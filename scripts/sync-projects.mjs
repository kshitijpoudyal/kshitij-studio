#!/usr/bin/env node
/**
 * Sync deployed projects into the Work section.
 *
 * Finds every GitHub repo owned by PORTFOLIO_OWNER that has a successful
 * "Production" deployment (Vercel creates these automatically) or carries the
 * `portfolio` topic, builds a Project entry for it, and writes
 * src/data/projects.generated.json. The site merges that file with the
 * hand-written entries in src/data/projects.ts.
 *
 * Per-repo controls:
 *   - topic `hide-from-portfolio`  → never listed
 *   - topic `portfolio`            → listed even without a Production deployment
 *   - topic `client-work` / `public-product` / `personal-tool` → sets the filter group
 *   - optional `portfolio.json` at the repo root overrides any field:
 *       { "title", "category", "group", "description", "featured", "tags",
 *         "image", "imageAlt", "href", "year", "status", "hide" }
 *
 * Env:
 *   GITHUB_TOKEN      token for the GitHub API (Actions provides one)
 *   PORTFOLIO_TOKEN   optional PAT; when set, private repos are included too
 *   PORTFOLIO_OWNER   GitHub user (default: kshitijpoudyal)
 *   SKIP_REPOS        comma-separated repo names to ignore
 *   SCREENSHOTS=1     take a screenshot with Playwright when a site has no og:image
 *   DRY_RUN=1         print the result instead of writing files
 */
import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_JSON = path.join(ROOT, 'src/data/projects.generated.json')
const MANUAL_TS = path.join(ROOT, 'src/data/projects.ts')
const THUMB_DIR = path.join(ROOT, 'public/auto')

const OWNER = process.env.PORTFOLIO_OWNER || 'kshitijpoudyal'
const PAT = process.env.PORTFOLIO_TOKEN || ''
const TOKEN = PAT || process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''
const SELF_REPO = (process.env.GITHUB_REPOSITORY || `${OWNER}/kshitij-studio`).split('/')[1]
const SKIP = new Set(
  [SELF_REPO, ...(process.env.SKIP_REPOS || '').split(',')].map((s) => s.trim()).filter(Boolean),
)
const DRY_RUN = process.env.DRY_RUN === '1'
const SCREENSHOTS = process.env.SCREENSHOTS === '1'

const CONTROL_TOPICS = new Set([
  'portfolio', 'hide-from-portfolio', 'client-work', 'public-product', 'personal-tool', 'featured',
])
const GROUPS = { 'client-work': 'Client Work', 'public-product': 'Public Product', 'personal-tool': 'Personal Tool' }
const VALID_GROUPS = new Set(Object.values(GROUPS))

// ── GitHub helpers ────────────────────────────────────────────────────────────
async function gh(urlPath, { allow404 = false } = {}) {
  const res = await fetch(`https://api.github.com${urlPath}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
  })
  if (allow404 && res.status === 404) return null
  if (!res.ok) throw new Error(`GitHub ${res.status} on ${urlPath}: ${await res.text()}`)
  return res.json()
}

async function listRepos() {
  const repos = []
  for (let page = 1; page < 20; page++) {
    const batch = PAT
      ? await gh(`/user/repos?affiliation=owner&visibility=all&per_page=100&page=${page}`)
      : await gh(`/users/${OWNER}/repos?type=owner&per_page=100&page=${page}`)
    repos.push(...batch)
    if (batch.length < 100) break
  }
  return repos.filter((r) => r.owner.login.toLowerCase() === OWNER.toLowerCase())
}

/** Latest successful Production deployment → { url, createdAt } or null */
async function productionDeployment(repo) {
  const deps = await gh(
    `/repos/${repo.full_name}/deployments?environment=Production&per_page=10`,
    { allow404: true },
  )
  for (const d of deps || []) {
    const statuses = await gh(`/repos/${repo.full_name}/deployments/${d.id}/statuses?per_page=5`)
    const ok = statuses.find((s) => s.state === 'success')
    if (ok) return { url: ok.environment_url || ok.target_url || null, createdAt: d.created_at }
  }
  return null
}

async function readManifest(repo) {
  const file = await gh(`/repos/${repo.full_name}/contents/portfolio.json`, { allow404: true })
  if (!file?.content) return {}
  try {
    return JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'))
  } catch (e) {
    console.warn(`  ! ${repo.name}: portfolio.json is not valid JSON, ignoring (${e.message})`)
    return {}
  }
}

// ── Live-site helpers ─────────────────────────────────────────────────────────
async function fetchPage(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) })
    return { ok: res.ok, finalUrl: res.url, html: res.ok ? await res.text() : '' }
  } catch {
    return { ok: false, finalUrl: url, html: '' }
  }
}

function meta(html, key) {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${key}["']`,
    'i',
  )
  const m = html.match(re)
  return m ? decodeEntities((m[1] || m[2]).trim()) : null
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
}

async function screenshot(url, file) {
  let chromium
  try {
    // PLAYWRIGHT_PATH lets CI install Playwright outside the repo's node_modules
    const spec = process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright'
    const mod = await import(spec)
    chromium = mod.chromium || mod.default?.chromium
  } catch {
    console.warn('  ! playwright not installed, skipping screenshot')
    return false
  }
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: file, type: 'png' })
    return true
  } catch (e) {
    console.warn(`  ! screenshot failed for ${url}: ${e.message}`)
    return false
  } finally {
    await browser.close()
  }
}

const exists = (p) => access(p).then(() => true, () => false)

// ── Mapping ───────────────────────────────────────────────────────────────────
const humanize = (name) =>
  name.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase())

const TECH_LABELS = {
  react: 'React', nextjs: 'Next.js', next: 'Next.js', vite: 'Vite', tailwindcss: 'Tailwind CSS',
  tailwind: 'Tailwind CSS', typescript: 'TypeScript', javascript: 'JavaScript', firebase: 'Firebase',
  supabase: 'Supabase', stripe: 'Stripe Integration', vue: 'Vue', svelte: 'Svelte', node: 'Node.js',
  nodejs: 'Node.js', astro: 'Astro', postgres: 'PostgreSQL', postgresql: 'PostgreSQL',
}
const label = (t) => TECH_LABELS[t.toLowerCase()] || humanize(t)

const hostOf = (u) => {
  try { return new URL(u).hostname.replace(/^www\./, '') } catch { return null }
}

/** Hosts and ids already covered by hand-written entries in projects.ts */
async function manualKeys() {
  const src = await readFile(MANUAL_TS, 'utf8')
  const ids = [...src.matchAll(/\bid:\s*['"]([^'"]+)['"]/g)].map((m) => m[1])
  const hosts = [...src.matchAll(/\bhref:\s*['"]([^'"]+)['"]/g)].map((m) => hostOf(m[1])).filter(Boolean)
  return { ids: new Set(ids), hosts: new Set(hosts) }
}

async function buildEntry(repo, deployment, manifest) {
  const topics = repo.topics || []
  // Prefer a custom domain (repo "Website" field) over the *.vercel.app URL
  const candidates = [manifest.href, repo.homepage, deployment?.url].filter(Boolean)
  let href = null
  let page = { ok: false, html: '' }
  for (const c of candidates) {
    const url = c.startsWith('http') ? c : `https://${c}`
    page = await fetchPage(url)
    if (page.ok) { href = url; break }
  }
  if (!href) {
    console.log(`  - ${repo.name}: no reachable live URL, skipping`)
    return null
  }

  const id = manifest.id || repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const title = manifest.title || humanize(repo.name)
  const description =
    manifest.description || repo.description || meta(page.html, 'og:description') ||
    meta(page.html, 'description') || `${title}, live at ${hostOf(href)}.`

  const groupTopic = topics.find((t) => GROUPS[t])
  const group = VALID_GROUPS.has(manifest.group) ? manifest.group : groupTopic ? GROUPS[groupTopic] : 'Personal Tool'

  const tags = manifest.tags || [
    ...new Set(
      [...topics.filter((t) => !CONTROL_TOPICS.has(t)).map(label), repo.language && label(repo.language)]
        .filter(Boolean),
    ),
  ].slice(0, 4)

  // Image: manifest → existing auto thumbnail → og:image → screenshot → placeholder
  let imageUrl = manifest.image || null
  const thumbFile = path.join(THUMB_DIR, `${id}.png`)
  if (!imageUrl && (await exists(thumbFile))) imageUrl = `/auto/${id}.png`
  if (!imageUrl) {
    const og = meta(page.html, 'og:image') || meta(page.html, 'twitter:image')
    if (og) imageUrl = new URL(og, page.finalUrl || href).toString()
  }
  if (!imageUrl && SCREENSHOTS && !DRY_RUN) {
    await mkdir(THUMB_DIR, { recursive: true })
    if (await screenshot(href, thumbFile)) imageUrl = `/auto/${id}.png`
  }

  return {
    id,
    title,
    category: manifest.category || (group === 'Client Work' ? 'Client Site' : 'Web App'),
    group,
    description,
    imageUrl,
    imageAlt: manifest.imageAlt || `${title} — ${description.split('.')[0]}`,
    featured: manifest.featured ?? topics.includes('featured'),
    href,
    year: manifest.year || new Date(deployment?.createdAt || repo.created_at).getFullYear(),
    status: manifest.status || 'live',
    tags,
    // Used only for ordering (newest first); stripped before writing
    _sortKey: deployment?.createdAt || repo.pushed_at,
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log(`Syncing deployed projects for ${OWNER}${PAT ? ' (incl. private repos)' : ' (public repos)'}`)
  const { ids: manualIds, hosts: manualHosts } = await manualKeys()
  const repos = (await listRepos()).filter((r) => !r.fork && !r.archived && !SKIP.has(r.name))

  const entries = []
  for (const repo of repos) {
    const topics = repo.topics || []
    if (topics.includes('hide-from-portfolio')) continue

    const deployment = await productionDeployment(repo)
    if (!deployment && !topics.includes('portfolio')) continue

    const manifest = await readManifest(repo)
    if (manifest.hide) continue

    console.log(`• ${repo.name}${deployment ? ' (deployed)' : ' (portfolio topic)'}`)
    const entry = await buildEntry(repo, deployment, manifest)
    if (!entry) continue
    if (manualIds.has(entry.id) || manualHosts.has(hostOf(entry.href))) {
      console.log(`  - already listed by hand in projects.ts, skipping`)
      continue
    }
    entries.push(entry)
  }

  entries.sort((a, b) => String(b._sortKey).localeCompare(String(a._sortKey)) || a.id.localeCompare(b.id))
  const clean = entries.map(({ _sortKey, ...e }) => e)
  const json = JSON.stringify(clean, null, 2) + '\n'

  if (DRY_RUN) {
    console.log(json)
    return
  }
  const prev = await readFile(OUT_JSON, 'utf8').catch(() => '')
  if (prev === json) {
    console.log('No changes.')
    return
  }
  await writeFile(OUT_JSON, json)
  console.log(`Wrote ${clean.length} project(s) to ${path.relative(ROOT, OUT_JSON)}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
