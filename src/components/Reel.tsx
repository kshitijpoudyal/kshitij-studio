import { useRef } from 'react'
import { motion } from 'framer-motion'
import { projects } from '../data/work'
import { rise } from '../lib/motion'
import ProjectLink from './ProjectLink'
import Shot from './Shot'

/** Client projects marked "featured", in a row you can swipe. */
export default function Reel() {
  const row = useRef<HTMLUListElement>(null)
  const items = projects.filter((p) => p.featured && p.group === 'Client Work')
  if (!items.length) return null

  const move = (by: number) => {
    const card = row.current?.firstElementChild as HTMLElement | null
    if (card) row.current!.scrollBy({ left: by * (card.offsetWidth + 22), behavior: 'smooth' })
  }

  return (
    <section className="clients">
      <motion.div className="wrap head" {...rise}>
        <h2>Made for clients</h2>
        {items.length > 1 && (
          <div className="arrows">
            <button type="button" aria-label="Previous project" onClick={() => move(-1)}><Chevron d="M12.5 4 6.5 10l6 6" /></button>
            <button type="button" aria-label="Next project" onClick={() => move(1)}><Chevron d="m7.5 4 6 6-6 6" /></button>
          </div>
        )}
      </motion.div>
      <ul className="reel" ref={row}>
        {items.map((p) => (
          <li key={p.id}>
            <ProjectLink id={p.id} from="reel" className="card">
              {(morph) => <><Shot project={p} style={morph} /><h3>{p.title}</h3><p>{p.summary}</p></>}
            </ProjectLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

const Chevron = ({ d }: { d: string }) => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
