import { useReducedMotion } from 'framer-motion'
import { forwardRef, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from 'react'
import { getTime, glideTo, LAST, names, setTime, subscribe } from './daylight'

const keys: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }
let used = false // the hint goes once you have tried it

/** Drag it, tap it or use the arrow keys to change the time of day. It travels from page to page. */
export default forwardRef<HTMLButtonElement, { hint?: boolean }>(function Sun({ hint }, ref) {
  const now = useSyncExternalStore(subscribe, () => Math.round(getTime()))
  const calm = !!useReducedMotion()
  const drag = useRef<{ x: number; from: number } | null>(null)
  const [tried, setTried] = useState(used)
  const touch = () => setTried((used = true))

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return
    drag.current = { x: e.clientX, from: getTime() }
    e.currentTarget.setPointerCapture(e.pointerId)
    setTime(getTime()) // catch it mid-glide
  }
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    const moved = (e.clientX - drag.current.x) / innerWidth
    setTime(drag.current.from + moved * (innerWidth <= 720 ? 4.8 : 8))
  }
  const up = (e: PointerEvent) => {
    if (!drag.current) return
    const { x, from } = drag.current
    drag.current = null
    touch()
    const tapped = e.type === 'pointerup' && Math.abs(e.clientX - x) < 5
    glideTo(tapped ? (Math.round(from) + 1) % (LAST + 1) : Math.round(getTime()), calm)
  }
  const press = (e: KeyboardEvent) => {
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? LAST : keys[e.key] && Math.max(0, Math.min(LAST, now + keys[e.key]))
    if (to === undefined) return
    e.preventDefault()
    touch()
    glideTo(to, calm)
  }

  return (
    <button
      ref={ref} type="button" className="sun" role="slider" aria-label="Time of day"
      aria-valuemin={0} aria-valuemax={LAST} aria-valuenow={now} aria-valuetext={names[now]}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={press}
    >
      {hint && <span className="hint" style={{ opacity: tried ? 0 : 1 }}>Drag to change the time</span>}
    </button>
  )
})
