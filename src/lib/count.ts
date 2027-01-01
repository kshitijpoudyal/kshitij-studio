/**
 * Counts page views and a few named actions for the private admin.
 * No cookies and nothing typed: only the page, where the visitor came from, and the action's name.
 */
const on =
  /^(www\.)?kshitijstudio\.com$/.test(location.hostname) &&
  !navigator.webdriver &&
  !(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl &&
  navigator.doNotTrack !== '1'

function cameFrom(): string | undefined {
  const tag = new URLSearchParams(location.search).get('utm_source')
  if (tag) return tag.slice(0, 100)
  try { return new URL(document.referrer).hostname } catch { return undefined }
}
// Read once: inside the site, moving between pages doesn't change it.
let source = on ? cameFrom() : undefined

export function count(kind: 'page' | 'action', name: string) {
  if (!on) return
  navigator.sendBeacon('https://admin.kshitijstudio.com/api/visit', JSON.stringify({ kind, name: name.slice(0, 200), source }))
  source = undefined
}
