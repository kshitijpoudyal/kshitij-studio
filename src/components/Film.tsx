import { AnimatePresence, motion } from 'framer-motion'
import { useId, useRef, useState, type CSSProperties } from 'react'
import type { Project } from '../data/work'
import { videosOf } from '../data/videos'
import { soft, spring } from '../lib/motion'
import Shot from './Shot'

/** The top of a project's page: its launch video, or its screenshot while it has none. */
export default function Film({ project: p, style }: { project: Project; style?: CSSProperties }) {
  const id = useId()
  const player = useRef<HTMLVideoElement>(null)
  const videos = videosOf(p.id)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  if (!videos.length) return <Shot project={p} eager style={style} />
  const v = videos[at]

  const play = () => {
    setPlaying(true)
    player.current?.play().catch(() => {})
    player.current?.focus({ preventScroll: true })
  }
  const pick = (i: number) => {
    if (i === at) return
    player.current?.pause()
    setPlaying(false)
    setAt(i)
  }

  return (
    <>
      <div className="shot film" style={style}>
        <video key={v.src} ref={player} src={v.src} aria-label={`${p.title}: ${v.name}`} preload="none" playsInline controls={playing} tabIndex={playing ? 0 : -1} onEnded={() => setPlaying(false)} />
        <AnimatePresence initial={false}>
          {!playing && (
            <motion.button key={v.src} type="button" className="play" aria-label={`Play ${p.title}: ${v.name}`} onClick={play} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ ...soft, duration: 0.45 }}>
              <img src={v.poster} alt="" width={1600} height={900} />
              <span><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true"><path d="M9 6.5v11l8.5-5.5z" /></svg></span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      {videos.length > 1 && (
        <div className="filters films" role="group" aria-label="Choose a video">
          {videos.map((x, i) => (
            <button key={x.src} type="button" aria-pressed={i === at} onClick={() => pick(i)}>
              {i === at && <motion.span layoutId={id} className="pill" transition={spring} />}
              <span>{x.name}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}
