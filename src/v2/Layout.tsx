import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, type MouseEvent } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import Contact from './Contact'

const nav = [
  { to: '/work', section: 'work', label: 'Work' },
  { to: '/#about', section: 'about', label: 'About' },
  { to: '/contact', section: 'contact', label: 'Contact' },
]

export default function Layout() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  const calm = useReducedMotion()
  const main = useRef<HTMLElement>(null)
  const header = useRef<HTMLElement>(null)
  const seen = useRef(pathname)

  // The home page holds every section, so its links glide down to them
  const glide = (e: MouseEvent, section?: string) => {
    if (!home || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    const behavior = calm ? 'auto' : 'smooth'
    if (section) document.getElementById(section)!.scrollIntoView({ behavior })
    else scrollTo({ top: 0, behavior })
  }

  // On the home page the header stays, and takes the color of whatever is under it
  useEffect(() => {
    const el = header.current!
    delete el.dataset.over
    if (!home) return
    const look = () => {
      const under = [...document.querySelectorAll<HTMLElement>('[data-over]')].filter((s) => {
        const r = s.getBoundingClientRect()
        return s !== el && r.top <= 38 && r.bottom > 38
      })
      const screens = document.querySelector('.rising')?.getBoundingClientRect()
      const passing = screens && screens.top < 120 && screens.bottom > -40
      el.dataset.over = under.pop()?.dataset.over ?? (passing ? 'screens' : 'sky')
    }
    look()
    addEventListener('scroll', look, { passive: true })
    addEventListener('resize', look)
    return () => {
      removeEventListener('scroll', look)
      removeEventListener('resize', look)
    }
  }, [home])

  // After moving to another page, start keyboard and screen reader users at its top
  useEffect(() => {
    if (seen.current === pathname) return
    seen.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  const on = (to: string) => (to === '/work' ? pathname.startsWith('/work') : to === pathname)
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header ref={header} className={home ? 'stays' : undefined}>
        <nav className="wrap" aria-label="Main">
          <Link to="/" viewTransition onClick={(e) => glide(e)} aria-current={home ? 'page' : undefined}>Kshitij Studio</Link>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} viewTransition onClick={(e) => glide(e, n.section)} aria-current={on(n.to) ? 'page' : undefined}>{n.label}</Link>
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
