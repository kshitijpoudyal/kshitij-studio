import type { CSSProperties } from 'react'
import { accentOf, type Project } from '../data/work'

/** A project's screenshot, or a simple drawn stand-in while it has none. */
export default function Shot({ project: p, eager, style }: { project: Project; eager?: boolean; style?: CSSProperties }) {
  if (!p.image) {
    return (
      <span className="shot stand-in" style={{ '--accent': accentOf(p), ...style } as CSSProperties} aria-hidden="true">
        <i style={{ width: '82%' }} /><i style={{ width: '54%' }} /><i style={{ width: '67%' }} /><i style={{ width: '31%' }} />
      </span>
    )
  }
  return (
    <span className="shot" style={style}>
      <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading={eager ? 'eager' : 'lazy'} />
    </span>
  )
}
