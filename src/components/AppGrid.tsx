import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useRef, useState, type PointerEvent } from 'react'
import { matches, projects, type Filter } from '../data/work'
import { spring } from '../lib/motion'
import AppIcon from './AppIcon'
import FilterBar from './FilterBar'
import ProjectLink from './ProjectLink'

let shownBefore = false // icons pop in on the first visit only, not when you come back

/** Every project as an app icon. Icons swell softly near the pointer. */
export default function AppGrid() {
  const [filter, setFilter] = useState<Filter>('All')
  const [first] = useState(() => !shownBefore && (shownBefore = true))
  const grid = useRef<HTMLUListElement>(null)
  const frame = useRef(0)
  const calm = useReducedMotion()

  const icons = () => grid.current?.querySelectorAll<HTMLElement>('.icon') ?? []
  const swell = (e: PointerEvent) => {
    if (calm || e.pointerType !== 'mouse' || frame.current) return
    const { clientX: x, clientY: y } = e
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const spots = [...icons()].map((el) => [el, el.parentElement!.getBoundingClientRect()] as const)
      spots.forEach(([el, r]) => {
        const near = Math.max(0, 1 - Math.hypot(x - (r.left + r.width / 2), y - (r.top + 46)) / 190)
        el.style.setProperty('--swell', (1 + 0.17 * near ** 1.5).toFixed(3))
      })
    })
  }
  const settle = () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    icons().forEach((el) => el.style.removeProperty('--swell'))
  }

  return (
    <div className="panel" id="apps">
      <FilterBar value={filter} onChange={setFilter} />
      <ul className="apps" ref={grid} onPointerMove={swell} onPointerLeave={settle}>
        <AnimatePresence mode="popLayout" initial={first}>
          {projects.filter((p) => matches(p, filter)).map((p, i) => (
            <motion.li
              key={p.id}
              layout="position"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1, transition: { ...spring, delay: first && filter === 'All' ? i * 0.03 : 0 } }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
              transition={spring}
            >
              <ProjectLink id={p.id} from="icon">
                {(morph) => <><AppIcon project={p} style={morph} />{p.title}</>}
              </ProjectLink>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
