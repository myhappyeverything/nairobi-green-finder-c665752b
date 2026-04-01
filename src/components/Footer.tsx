import { Link } from 'react-router-dom';
import { Recycle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
              <Recycle className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm text-foreground tracking-tight">Green Pages</span>
          </div>

          <nav className="flex items-center gap-5 text-sm text-muted-foreground">
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link to="/admin/login" className="hover:text-foreground transition-colors">Admin</Link>
          </nav>

          <p className="text-xs text-muted-foreground">© 2026 Introverts Make Stuff</p>
        </div>
      </div>
    </footer>
  );
}
