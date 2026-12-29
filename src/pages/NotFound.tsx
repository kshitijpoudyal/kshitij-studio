import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/usePageMeta'

export default function NotFound() {
  usePageMeta('Page not found')
  return (
    <div className="wrap missing">
      <h1>This page isn’t here</h1>
      <p className="lead">It may have moved. All the projects are on the Work page.</p>
      <Link className="btn" to="/work" viewTransition>See the work</Link>
    </div>
  )
}
