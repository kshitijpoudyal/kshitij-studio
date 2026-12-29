import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import ProjectLink from '../components/ProjectLink'
import Shot from '../components/Shot'
import { projects } from '../data/work'
import { getTime, subscribe } from './daylight'
import Sun from './Sun'

const HORIZON = 0.83 // how far down the sky the land starts, as in styles.css
const rising = projects.filter((p) => p.image).slice(0, 3)

/** The sky. As you scroll, the sun goes down and project screens come up from the horizon. */
export default function Hero() {
  const hero = useRef<HTMLDivElement>(null)
  const sky = useRef<HTMLDivElement>(null)
  const say = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLUListElement>(null)
  const sun = useRef<HTMLButtonElement>(null)
  const calm = useReducedMotion()

  useEffect(() => {
    const place = () => {
      const w = sky.current!.clientWidth
      const h = sky.current!.clientHeight
      const small = w <= 720
      const room = hero.current!.offsetHeight - h
      const p = room > 0 && !calm ? Math.max(0, Math.min(1, scrollY / room)) : 0

      // The sun follows an arc through the day, then sinks as you scroll
      const day = getTime() / 3
      const arc = Math.abs(Math.sin(day * Math.PI * 1.5))
      const x = small ? 0.26 + day * 0.5 : 0.79 + day * 0.09
      const words = say.current!.offsetHeight + sun.current!.offsetHeight / 2 + 12
      const y = small ? Math.max(words, (0.58 - arc * 0.045) * h) : (0.5 - arc * 0.21) * h
      sun.current!.style.translate = `${x * w}px ${y + p * 0.62 * h}px`

      // Screens start as a peek over the horizon and end clear of it
      const tall = row.current!.offsetHeight
      const peek = small ? 0.72 : 0.42
      const up = tall * peek + (tall * (1 - peek) + h * 0.2) * (1 - (1 - p) ** 2)
      row.current!.style.translate = `0 ${-up}px`
      say.current!.style.translate = `0 ${-p * h * 0.16}px`
      say.current!.style.opacity = `${1 - Math.max(0, p - 0.12) * 2.4}`
    }
    place()
    const stop = subscribe(place)
    const size = new ResizeObserver(place)
    size.observe(sky.current!)
    size.observe(row.current!)
    addEventListener('scroll', place, { passive: true })
    return () => {
      stop()
      size.disconnect()
      removeEventListener('scroll', place)
    }
  }, [calm])

  return (
    <div className="hero" ref={hero}>
      <div className="sky" ref={sky}>
        <div className="wrap say" ref={say}>
          <h1>I design and build apps for everyday life</h1>
          <p className="lead">I’m Kshitij, a software engineer. I make websites and apps for small businesses, and tools of my own.</p>
        </div>
        <Sun ref={sun} hint />
        <ul className="wrap rising" ref={row}>
          {rising.map((p) => (
            <li key={p.id}>
              <ProjectLink id={p.id} from="reel">{(morph) => <Shot project={p} eager style={morph} />}</ProjectLink>
            </li>
          ))}
        </ul>
        <div className="land" style={{ top: `${HORIZON * 100}%` }} data-over="land" />
      </div>
    </div>
  )
}
