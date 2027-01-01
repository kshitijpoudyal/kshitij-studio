import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, type MouseEvent } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { count } from '../lib/count'
import { spring } from '../lib/motion'
import Contact from './Contact'

const nav = [
  { to: '/work', label: 'Work', on: (path: string) => path.startsWith('/work') },
  { to: '/#about', label: 'About', on: () => false },
  { to: '/contact', label: 'Contact', on: (path: string) => path === '/contact' },
]

export default function Layout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const seen = useRef(pathname)

  const calm = useReducedMotion()

  // Already on the home page: glide down to the section
  const glide = (e: MouseEvent, to: string) => {
    const target = pathname === '/' && to.startsWith('/#') && document.getElementById(to.slice(2))
    if (!target) return
    e.preventDefault()
    target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  }

  useEffect(() => count('page', pathname), [pathname])

  // After moving to another page, start keyboard and screen reader users at its top
  useEffect(() => {
    if (seen.current === pathname) return
    seen.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <nav className="wrap" aria-label="Main">
          <Link to="/" viewTransition aria-current={pathname === '/' ? 'page' : undefined}>Kshitij Studio</Link>
          {nav.map(({ to, label, on }) => (
            <Link key={to} to={to} viewTransition onClick={(e) => glide(e, to)} aria-current={on(pathname) ? 'page' : undefined}>
              {on(pathname) && <motion.span layoutId="nav" className="pill" transition={spring} />}
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
        {pathname !== '/contact' && <Contact />}
      </main>
      <ScrollRestoration />
    </>
  )
}
