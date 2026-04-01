import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type Status = 'working' | 'error';

function getNextFromUrl(url: URL) {
  const next = url.searchParams.get('next');
  if (!next) return null;
  // Only allow internal redirects.
  if (!next.startsWith('/')) return null;
  return next;
}

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState<Status>('working');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const url = useMemo(() => new URL(window.location.href), [location.key]);
  const next = useMemo(() => getNextFromUrl(url) ?? '/admin/set-password', [url]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!isSupabaseConfigured) {
        setStatus('error');
        setErrorMessage('Supabase is not configured.');
        return;
      }

      try {
        // Supabase email links may arrive as:
        // - PKCE: ?code=...
        // - token_hash: ?token_hash=...&type=invite|recovery|magiclink|signup
        // - legacy implicit: #access_token=...&refresh_token=...
        const code = url.searchParams.get('code');
        const tokenHash = url.searchParams.get('token_hash');
        const type = url.searchParams.get('type') ?? undefined;

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({
            type: type as 'invite' | 'recovery' | 'magiclink' | 'signup',
            token_hash: tokenHash,
          });
          if (error) throw error;
        } else if (url.hash) {
          const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
          const access_token = hash.get('access_token');
          const refresh_token = hash.get('refresh_token');
          if (access_token && refresh_token) {
            const { error } = await supabase.auth.setSession({ access_token, refresh_token });
            if (error) throw error;
          } else {
            throw new Error('Missing access token in URL.');
          }
        } else {
          const hasNextOnly =
            url.searchParams.has('next') &&
            [...url.searchParams.keys()].every((k) => k === 'next');
          if (hasNextOnly) {
            throw new Error(
              'No auth token in this link. Use {{ .ConfirmationURL }} in the invite email (not a plain /auth/callback URL). Set redirectTo when sending the invite, and add that full callback URL under Supabase → Authentication → Redirect URLs.'
            );
          }
          throw new Error('No auth parameters found in URL.');
        }

        const { data } = await supabase.auth.getSession();
        if (!data.session) throw new Error('No session was created.');

        if (cancelled) return;
        navigate(next, { replace: true });
      } catch (err: unknown) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Auth callback failed.';
        setStatus('error');
        setErrorMessage(message);
        toast.error(message);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [navigate, next, url]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container py-16 flex items-center justify-center">
        <div className="w-full max-w-md bg-card border rounded-xl p-6">
          {status === 'working' ? (
            <>
              <h1 className="text-xl font-bold text-foreground">Signing you in…</h1>
              <p className="text-sm text-muted-foreground mt-2">
                Please wait while we securely complete your sign-in.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-xl font-bold text-foreground">Link could not be verified</h1>
              <p className="text-sm text-muted-foreground mt-2">{errorMessage}</p>
              <div className="mt-5 flex gap-3">
                <Button onClick={() => navigate('/admin/login')}>Go to Admin Login</Button>
                <Button variant="outline" onClick={() => navigate('/')}>Home</Button>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

