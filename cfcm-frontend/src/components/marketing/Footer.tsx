import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-10 font-mono text-xs tracking-wider text-muted-foreground uppercase md:flex-row">
        <span className="font-heading font-bold tracking-[0.35em] text-foreground">CFCM</span>
        <div className="flex gap-6">
          <Link to="/login" className="hover:text-foreground">Log in</Link>
          <Link to="/register" className="hover:text-foreground">Register</Link>
          <a href="#campus" className="hover:text-foreground">Campus</a>
        </div>
        <p>© {new Date().getFullYear()} CFCM</p>
      </div>
    </footer>
  )
}