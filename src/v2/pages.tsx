import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Film from '../components/Film'
import FilterBar from '../components/FilterBar'
import ProjectLink from '../components/ProjectLink'
import Shot from '../components/Shot'
import { pastClients } from '../data/site'
import { findProject, madeFor, matches, projects, type Filter } from '../data/work'
import { rise, spring } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'
import { Footer, Mail } from './Contact'
import Hero from './Hero'
import Sun from './Sun'

function WorkGrid() {
  const [filter, setFilter] = useState<Filter>('All')
  return (
    <>
      <FilterBar value={filter} onChange={setFilter} />
      <ul className="cards">
        <AnimatePresence mode="popLayout" initial={false}>
          {projects.filter((p) => matches(p, filter)).map((p) => (
            <motion.li key={p.id} layout="position" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }} transition={spring}>
              <ProjectLink id={p.id} from="work" className="card">
                {(morph) => <><Shot project={p} style={morph} /><h3>{p.title}</h3><p>{p.category}, {p.year}</p></>}
              </ProjectLink>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  )
}

export function Home() {
  usePageMeta(null)
  return (
    <>
      <Hero />
      <section className="on-land" id="work" data-over="land">
        <div className="wrap"><h2>Everything I’ve built</h2><WorkGrid /></div>
      </section>
      <section id="about" data-over="low">
        <div className="wrap">
          <div className="about">
            <motion.p className="word" lang="ne" {...rise}>क्षितिज</motion.p>
            <motion.div {...rise}>
              <h2>Kshitij means horizon</h2>
              <p>I’m a software engineer working across web, mobile and the services behind them. By day I build products for large companies through NTT DATA.</p>
              <p>Outside of work I make small tools that fix everyday problems, and websites for local businesses. I remove friction before I add features, and I’d rather ship something that works than polish something that never ships.</p>
            </motion.div>
          </div>
          <motion.div className="past" {...rise}>
            <h3>Products I’ve worked on through NTT DATA</h3>
            <ul>{pastClients.map((c) => <li key={c.name}><span>{c.name}</span>{c.what}</li>)}</ul>
          </motion.div>
        </div>
      </section>
    </>
  )
}

export function Work() {
  usePageMeta('Work', 'Websites, apps and games by Kshitij Studio, for clients and for everyday life.')
  return (
    <>
      <div className="top"><div className="wrap"><h1>Everything I’ve built</h1></div><Sun /></div>
      <div className="on-land body"><div className="wrap"><h2 className="unseen">Projects</h2><WorkGrid /></div></div>
    </>
  )
}

export function Project() {
  const p = findProject(useParams().id)
  usePageMeta(p?.title ?? 'Page not found', p?.summary)
  if (!p) return <Missing />
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <article>
      <div className="top project"><div className="wrap"><h1>{p.title}</h1></div><Sun /></div>
      <div className="on-land body">
        <div className="wrap narrow">
          <Film key={p.id} project={p} style={{ viewTransitionName: 'shot' }} />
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
            {p.href && <a className="btn" href={p.href} target="_blank" rel="noopener noreferrer">Visit the site</a>}
            <Link className="btn quiet" to="/work" viewTransition>All work</Link>
            {next !== p && <Link className="next" to={`/work/${next.id}`} viewTransition><span>Next</span>{next.title}</Link>}
          </div>
        </div>
      </div>
    </article>
  )
}

export function ContactPage() {
  usePageMeta('Contact', 'Tell Kshitij Studio about the website or app you would like to build.')
  return (
    <div className="top full">
      <div className="wrap">
        <h1>Tell me what you’d like to build</h1>
        <p className="lead">Send me a few lines about it and I’ll write back within two working days.</p>
        <Mail />
      </div>
      <Sun />
      <Footer />
    </div>
  )
}

const Missing = () => (
  <div className="top missing">
    <div className="wrap">
      <h1>This page isn’t here</h1>
      <p className="lead">It may have moved. All the projects are on the Work page.</p>
      <Link className="btn" to="/work" viewTransition>See the work</Link>
    </div>
    <Sun />
  </div>
)
export function NotFound() {
  usePageMeta('Page not found')
  return <Missing />
}
