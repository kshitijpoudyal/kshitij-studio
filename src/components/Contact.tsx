import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { email, socialLinks } from '../data/site'
import { count } from '../lib/count'
import { rise } from '../lib/motion'

/** Closes every page. On /contact it is the page, so its title is the h1. */
export default function Contact({ page }: { page?: boolean }) {
  const Title = page ? motion.h1 : motion.h2
  return (
    <section className={page ? 'contact full' : 'contact'} id="contact">
      <div className="wrap">
        <div>
          <Title {...rise}>Tell me what you’d like to build</Title>
          <motion.p className="lead" {...rise}>Send me a few lines about it and I’ll write back within two working days.</motion.p>
          <motion.div className="mail" {...rise}>
            <span id="email">{email}</span>
            <a className="btn" href={`mailto:${email}`} onClick={() => count('action', 'Wrote an email')}>Write an email</a>
            <CopyButton />
          </motion.div>
        </div>
        <footer>
          <span>Kshitij Studio, {new Date().getFullYear()}</span>
          {socialLinks.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" onClick={() => count('action', `Opened ${l.label}`)}>{l.label}</a>)}
        </footer>
      </div>
    </section>
  )
}

function CopyButton() {
  const [note, setNote] = useState('')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    let done = 'Copied'
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      getSelection()?.selectAllChildren(document.getElementById('email')!)
      done = 'Address selected'
    }
    setNote(done)
    count('action', 'Copied the email address')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNote(''), 1800)
  }
  const label = note || 'Copy address'
  return (
    <button type="button" className={note ? 'btn quiet done' : 'btn quiet'} onClick={copy} aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>{label}</motion.span>
      </AnimatePresence>
    </button>
  )
}
