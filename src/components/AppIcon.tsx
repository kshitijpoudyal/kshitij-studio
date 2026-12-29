import type { CSSProperties } from 'react'
import { accentOf, type Project } from '../data/work'

// One drawing per project, on a 100 by 100 tile. S draws a line, F a filled shape, O a dot.
const w = '#fff'
const S = (d: string, c = w, s = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/>`
const F = (d: string, c = w) => `<path d="${d}" fill="${c}"/>`
const O = (x: number, y: number, r: number, c = w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const petals = (n: number, r: number, d: number, c: string) => Array.from({ length: n }, (_, i) => O(50 + d * Math.cos((i * 2 * Math.PI) / n - 1.57), 50 + d * Math.sin((i * 2 * Math.PI) / n - 1.57), r, c)).join('')
const drawings: Record<string, string> = {
  'everest-momo': F('M18 66c0-22 15-36 32-36s32 14 32 36c0 5-5 8-32 8s-32-3-32-8z') + S('M50 32c-2 12-8 18-16 24M50 32c0 12 0 18 0 26M50 32c2 12 8 18 16 24', '#c9a227', 4) + O(50, 30, 6),
  'peak-paw-chew': F('M50 48c12 0 22 12 22 22 0 8-7 10-12 8-6-2-14-2-20 0-5 2-12 0-12-8 0-10 10-22 22-22z') + O(26, 46, 8) + O(41, 31, 8.5) + O(59, 31, 8.5) + O(74, 46, 8),
  'job-board': F('M28 20h34l12 12v44a5 5 0 0 1-5 5H28a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5z') + S('m36 56 9 9 18-20', '#2f6df6', 7),
  'recipe-page': F('M22 46h56v20a13 13 0 0 1-13 13H35a13 13 0 0 1-13-13z') + S('M14 50h8M78 50h8M26 38h48') + O(50, 29, 5),
  khelau:
    '<g transform="rotate(-14 50 50)"><rect x="24" y="22" width="38" height="54" rx="7" fill="#bfe3cf"/></g><g transform="rotate(8 50 50)"><rect x="35" y="23" width="38" height="54" rx="7" fill="#fff"/>' +
    F('M54 36c7 9 13 12 13 19a6.5 6.5 0 0 1-11 4c0 4 1 6 3 8H49c2-2 3-4 3-8a6.5 6.5 0 0 1-11-4c0-7 6-10 13-19z', '#14694a') +
    '</g>',
  'hustle-books': '<rect x="22" y="54" width="14" height="24" rx="5" fill="#fff"/><rect x="43" y="38" width="14" height="40" rx="5" fill="#fff"/><rect x="64" y="22" width="14" height="56" rx="5" fill="#1d3f73"/>',
  'new-special-eyebrows-beauty': S('M20 40c14-14 40-18 60-4', w, 8) + F('M20 62c12-14 48-14 60 0-12 13-48 13-60 0z') + O(50, 62, 8, '#a83a5b'),
  'princess-nature': petals(5, 14, 18, w) + O(50, 50, 10, '#ffd95a'),
  'expense-tracker': O(50, 50, 30) + F('M50 50V20a30 30 0 0 1 28.5 20.7z', '#ffb4c3') + O(50, 50, 12, '#b8304f'),
  'pasal-karobar': F('M26 50h48v26a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4z', '#a9c4ea') + F('M24 24h52l8 22a8.7 8.7 0 0 1-17 3 8.7 8.7 0 0 1-17 0 8.7 8.7 0 0 1-17 0 8.7 8.7 0 0 1-17-3z') + F('M43 60h14v20H43z', '#1c3f73'),
  'save-the-date': F('M50 78C20 58 20 42 24 34c6-11 21-10 26 2 5-12 20-13 26-2 4 8 4 24-26 44z'),
  'wedding-budget-planner': '<circle cx="50" cy="60" r="20" fill="none" stroke="#fff" stroke-width="7"/>' + F('M50 40 37 26l6-8h14l6 8z', '#ffe9a6'),
  'review-club': F('m50 19 9.5 20.5 22 2.7-16.2 15.3 4.2 22L50 68.6 30.5 79.5l4.2-22L18.5 42.2l22-2.7z', '#ffc94d'),
}

/** The project's app icon. A project without a drawing shows its first letter. */
export default function AppIcon({ project: p, style }: { project: Project; style?: CSSProperties }) {
  const drawing = drawings[p.id]
  return (
    <span className="icon" style={{ '--accent': accentOf(p), ...style } as CSSProperties} aria-hidden="true">
      {drawing ? <svg viewBox="0 0 100 100" dangerouslySetInnerHTML={{ __html: drawing }} /> : <span>{p.title.trim()[0]?.toUpperCase()}</span>}
    </span>
  )
}
