import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
         <img
  src="/logo-narrow.png"
  alt="Green Pages"
  className="h-6 w-auto"
/>

          <nav className="flex items-center gap-5 text-sm text-muted-foreground">
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link to="/admin/login" className="hover:text-foreground transition-colors">Admin</Link>
          </nav>

          <p className="text-xs text-muted-foreground">© Introverts Make Stuff (2026)</p>
        </div>
      </div>
    </footer>
  );
}
