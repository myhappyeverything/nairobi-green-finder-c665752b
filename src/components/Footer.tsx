import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t bg-muted/20">
      <div className="container py-3">
        <div className="flex items-center justify-between gap-3">
          <img src="/logo-narrow.png" alt="Green Pages" className="h-4 w-auto opacity-70" />
          <nav className="flex items-center gap-4">
            <Link to="/privacy" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
            <Link to="/admin/login" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">Admin</Link>
          </nav>
          <p className="text-[11px] text-muted-foreground/70">© Introverts Make Stuff</p>
        </div>
      </div>
    </footer>
  );
}
