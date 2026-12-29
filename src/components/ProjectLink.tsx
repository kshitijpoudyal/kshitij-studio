import { useContext, type CSSProperties, type ReactNode } from 'react'
import { Link, UNSAFE_ViewTransitionContext as ViewTransitionContext, useViewTransitionState } from 'react-router-dom'

/**
 * A link to a project page that carries its picture along: an icon opens up into
 * the whole page, a screenshot moves to the page's screenshot. Going back plays it
 * in reverse. The same project can be on screen twice, so we remember which link
 * was used: the browser allows only one element per morph.
 */
type Place = 'icon' | 'reel' | 'work'
let origin = { from: 'icon' as Place, id: '' }

const nameFor = (from: Place) => (from === 'icon' ? 'project' : 'shot')

/** For the project page: which of its parts takes part in the morph, if any. */
export function useArrival(): 'project' | 'shot' | null {
  const vt = useContext(ViewTransitionContext)
  const between = vt.isTransitioning && [vt.currentLocation, vt.nextLocation].every((l) => l.pathname.startsWith('/work/'))
  return between ? null : nameFor(origin.from) // from one project to the next, just cross-fade
}

interface Props {
  id: string
  from: Place
  className?: string
  children: (morph: CSSProperties | undefined) => ReactNode
}

export default function ProjectLink({ id, from, className, children }: Props) {
  const to = `/work/${id}`
  const moving = useViewTransitionState(to)
  return (
    <Link to={to} viewTransition className={className} onClick={() => { origin = { from, id } }}>
      {children(moving && origin.id === id && origin.from === from ? { viewTransitionName: nameFor(from) } : undefined)}
    </Link>
  )
}
