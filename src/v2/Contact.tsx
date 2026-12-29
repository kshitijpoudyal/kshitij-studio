import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { CopyButton } from '../components/Contact'
import { email, socialLinks } from '../data/site'
import { rise } from '../lib/motion'

export const Mail = () => (
  <div className="mail">
    <span id="email">{email}</span>
    <a className="btn" href={`mailto:${email}`}>Write an email</a>
    <CopyButton />
  </div>
)

export const Footer = () => (
  <footer>
    <div className="wrap">
      <span>Kshitij Studio, {new Date().getFullYear()}</span>
      {socialLinks.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
    </div>
  </footer>
)

/** Closes every page. The sun comes up behind the footer as you reach it. */
export default function Contact() {
  const band = useRef<HTMLElement>(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: band, offset: ['start end', 'end end'] })
  const y = useTransform(scrollYProgress, [0, 1], ['100%', '46%'])
  return (
    <section className="contact" id="contact" ref={band} data-over="land">
      <motion.div className="set" style={{ y: calm ? '46%' : y }} aria-hidden="true" />
      <div className="wrap">
        <motion.h2 {...rise}>Tell me what you’d like to build</motion.h2>
        <motion.p className="lead" {...rise}>Send me a few lines about it and I’ll write back within two working days.</motion.p>
        <motion.div {...rise}><Mail /></motion.div>
      </div>
      <Footer />
    </section>
  )
}
