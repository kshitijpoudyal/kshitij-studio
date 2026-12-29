import { motion } from 'framer-motion'
import { useId } from 'react'
import { groupLabel, groups, type Filter } from '../data/work'
import { spring } from '../lib/motion'

export default function FilterBar({ value, onChange }: { value: Filter; onChange: (f: Filter) => void }) {
  const id = useId()
  const all: Filter[] = ['All', ...groups]
  return (
    <div className="filters" role="group" aria-label="Filter projects">
      {all.map((f) => (
        <button key={f} type="button" aria-pressed={f === value} onClick={() => onChange(f)}>
          {f === value && <motion.span layoutId={id} className="pill" transition={spring} />}
          <span>{f === 'All' ? 'All' : groupLabel[f]}</span>
        </button>
      ))}
    </div>
  )
}
