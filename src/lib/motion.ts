/** Moves that carry something to a new place. A small overshoot, then rest. */
export const spring = { type: 'spring', stiffness: 260, damping: 26 } as const
/** Things that fade or drift in. */
export const soft = { duration: 0.8, ease: [0.22, 0.8, 0.24, 1] } as const

export const rise = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: soft,
}
