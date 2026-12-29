/**
 * The time of day, from 0 (morning) through midday and evening to 3 (night). It colors
 * the whole site through CSS variables on <html>, and stays put as you move between pages.
 */
export const names = ['Morning', 'Midday', 'Evening', 'Night']
export const LAST = names.length - 1

const vars = ['--sky-top', '--sky-low', '--land', '--sun']
const colors = [
  ['#a9cbef', '#ffdcc4', '#2a4468', '#ff9466'],
  ['#7dbbf3', '#dcf0ff', '#1d5688', '#ffd76a'],
  ['#9a92de', '#ffb8a0', '#3b2f66', '#ff6f5a'],
  ['#101a3a', '#34487f', '#0a1128', '#f4f1dc'],
]
const ink = ['#15263f', '#0b2440', '#1a1238', '#f3f5ff']

const hour = new Date().getHours()
let time = hour < 5 || hour >= 20 ? 3 : hour < 10 ? 0 : hour < 16 ? 1 : 2
let frame = 0
const listeners = new Set<() => void>()

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a: string, b: string, k: number) => {
  const to = rgb(b)
  return `rgb(${rgb(a).map((v, i) => Math.round(v + (to[i] - v) * k)).join(' ')})`
}

function paint() {
  const root = document.documentElement.style
  const i = Math.min(LAST - 1, Math.floor(time))
  vars.forEach((name, j) => root.setProperty(name, mix(colors[i][j], colors[i + 1][j], time - i)))
  root.setProperty('--ink', ink[time > 2.45 ? 3 : Math.min(2, Math.round(time))])
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', root.getPropertyValue('--sky-top'))
  listeners.forEach((f) => f())
}

export const getTime = () => time
export const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}
export function setTime(to: number) {
  cancelAnimationFrame(frame)
  time = Math.max(0, Math.min(LAST, to))
  paint()
}
/** Ease over to a time of day instead of jumping to it. */
export function glideTo(to: number, jump: boolean) {
  cancelAnimationFrame(frame)
  if (jump) return setTime(to)
  let last = performance.now()
  const step = (now: number) => {
    time += (to - time) * (1 - Math.exp((last - now) / 210))
    last = now
    if (Math.abs(to - time) < 0.003) time = to
    paint()
    if (time !== to) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

paint()
