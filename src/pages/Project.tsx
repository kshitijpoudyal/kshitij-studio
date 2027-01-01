import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import AppIcon from '../components/AppIcon'
import Film from '../components/Film'
import { useArrival } from '../components/ProjectLink'
import { accentOf, findProject, madeFor, projects } from '../data/work'
import { count } from '../lib/count'
import { usePageMeta } from '../lib/usePageMeta'
import NotFound from './NotFound'

export default function Project() {
  const arrival = useArrival()
  const p = findProject(useParams().id)
  usePageMeta(p?.title ?? 'Page not found', p?.summary)
  if (!p) return <NotFound />
  const next = projects[(projects.indexOf(p) + 1) % projects.length]

  return (
    <article className="project" style={{ '--accent': accentOf(p), viewTransitionName: arrival === 'project' ? 'project' : undefined } as CSSProperties}>
      <div className="wrap">
        <div className="title"><AppIcon project={p} /><h1>{p.title}</h1></div>
        <Film key={p.id} project={p} style={arrival === 'shot' ? { viewTransitionName: 'shot' } : undefined} />
        <div className="info">
          <div>
            <p className="lead">{p.summary}</p>
            {p.description && <p>{p.description}</p>}
          </div>
          <dl>
            <div><dt>Type</dt><dd>{p.category}, {madeFor[p.group]}</dd></div>
            <div><dt>Year</dt><dd>{p.year}</dd></div>
            {p.tags.length > 0 && <div><dt>Built with</dt><dd>{p.tags.join(', ')}</dd></div>}
          </dl>
        </div>
        <div className="actions">
          {p.href && <a className="btn" href={p.href} target="_blank" rel="noopener noreferrer" onClick={() => count('action', `Visited ${p.title}`)}>Visit the site</a>}
          <Link className="btn quiet" to="/work" viewTransition>All work</Link>
          {next !== p && <Link className="next" to={`/work/${next.id}`} viewTransition><AppIcon project={next} /><span><small>Next</small>{next.title}</span></Link>}
        </div>
      </div>
    </article>
  )
}
