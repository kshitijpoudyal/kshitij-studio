import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import AppGrid from '../components/AppGrid'
import Reel from '../components/Reel'
import { pastClients } from '../data/site'
import { rise } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'

export default function Home() {
  usePageMeta(null)
  return (
    <>
      <div className="wrap hero">
        <div>
          <h1>I design and build apps for everyday life</h1>
          <p className="lead">I’m Kshitij, a software engineer. I make websites and apps for small businesses, and tools of my own. Tap any app to open it.</p>
          <Link className="btn" to="/contact" viewTransition>Start a project</Link>
        </div>
        <AppGrid />
      </div>

      <Reel />

      <section id="about">
        <div className="wrap">
          <div className="about">
            <motion.h2 {...rise}>Small tools, made with care</motion.h2>
            <motion.div {...rise}>
              <p>I’m a software engineer working across web, mobile and the services behind them. By day I build products for large companies through NTT DATA.</p>
              <p>Outside of work I make small tools that fix everyday problems, and websites for local businesses. I remove friction before I add features, and I’d rather ship something that works than polish something that never ships.</p>
            </motion.div>
          </div>
          <motion.h3 {...rise}>Products I’ve worked on through NTT DATA</motion.h3>
          <motion.ul className="past" {...rise}>
            {pastClients.map((c) => <li key={c.name}><span>{c.name}</span>{c.what}</li>)}
          </motion.ul>
        </div>
      </section>
    </>
  )
}
