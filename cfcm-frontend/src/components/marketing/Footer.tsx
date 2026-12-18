import { Link } from 'react-router-dom'
import { CubeIcon } from '@phosphor-icons/react'

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-10 text-sm text-muted-foreground md:flex-row">
        <div className="flex items-center gap-2 font-medium text-foreground">
          <CubeIcon weight="fill" className="size-5 text-primary" /> CFCM
          <span className="font-normal text-muted-foreground">· Campus Facility & Classroom Manager</span>
        </div>
        <div className="flex gap-6">
          <Link to="/login" className="hover:text-foreground">Log in</Link>
          <Link to="/register" className="hover:text-foreground">Register</Link>
          <a href="#campus" className="hover:text-foreground">Campus</a>
        </div>
        <p>© {new Date().getFullYear()} CFCM. Built for campuses.</p>
      </div>
    </footer>
  )
}