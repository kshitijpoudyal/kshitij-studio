import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import FilterBar from '../components/FilterBar'
import AppIcon from '../components/AppIcon'
import ProjectLink from '../components/ProjectLink'
import Shot from '../components/Shot'
import { groupLabel, matches, projects, type Filter } from '../data/work'
import { count } from '../lib/count'
import { spring } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'

export default function Work() {
  usePageMeta('Work', 'Websites, apps and games by Kshitij Studio, for clients and for everyday life.')
  const [filter, setFilter] = useState<Filter>('All')
  return (
    <div className="wrap work">
      <h1>Everything I’ve built</h1>
      <FilterBar value={filter} onChange={(f) => { setFilter(f); count('action', `Filtered by ${f === 'All' ? f : groupLabel[f]}`) }} />
      <ul className="cards">
        <AnimatePresence mode="popLayout" initial={false}>
          {projects.filter((p) => matches(p, filter)).map((p, i) => (
            <motion.li key={p.id} layout="position" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }} transition={spring}>
              <ProjectLink id={p.id} from="work" className="card">
                {(morph) => (
                  <>
                    <Shot project={p} eager={i < 3} style={morph} />
                    <span className="label"><AppIcon project={p} /><span><h2>{p.title}</h2><p>{p.category}, {p.year}</p></span></span>
                  </>
                )}
              </ProjectLink>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
