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
 * portfolio.config.json (in this repo) lists the GitHub owners to scan and
 * "pinned" repos that are always listed, with any card fields to override.
 * Pinned repos keep their last card if the repo or site can't be read.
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
const CONFIG_FILE = path.join(ROOT, 'portfolio.config.json')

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

async function listRepos(owners) {
  const wanted = new Set(owners.map((o) => o.toLowerCase()))
  const repos = []
  const pages = async (base) => {
    for (let page = 1; page < 20; page++) {
      const batch = await gh(`${base}${base.includes('?') ? '&' : '?'}per_page=100&page=${page}`, { allow404: true })
      if (!batch) return
      repos.push(...batch)
      if (batch.length < 100) return
    }
  }
  if (PAT) {
    // Everything the token can see: your repos plus orgs you belong to
    await pages('/user/repos?affiliation=owner,organization_member&visibility=all')
  } else {
    // Public repos only (works for both users and organizations)
    for (const owner of owners) await pages(`/users/${owner}/repos?type=owner`)
  }
  const seen = new Set()
  return repos.filter((r) => {
    if (!wanted.has(r.owner.login.toLowerCase()) || seen.has(r.full_name)) return false
    seen.add(r.full_name)
    return true
  })
}

async function loadConfig() {
  try {
    const cfg = JSON.parse(await readFile(CONFIG_FILE, 'utf8'))
    return { owners: cfg.owners?.length ? cfg.owners : [OWNER], repos: cfg.repos || {} }
  } catch (e) {
    if (e.code !== 'ENOENT') throw new Error(`portfolio.config.json: ${e.message}`)
    return { owners: [OWNER], repos: {} }
  }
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
    await page.screenshot({ path: file, type: 'jpeg', quality: 80 })
    return true
  } catch (e) {
    console.warn(`  ! screenshot failed for ${url}: ${e.message}`)
    return false
  } finally {
    await browser.close()
  }
}

let MANUAL = { ids: new Set(), hosts: new Set() }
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
  // Already on the site by hand: stop here, before any screenshot is taken
  if (MANUAL.ids.has(id) || MANUAL.hosts.has(hostOf(href))) return { duplicate: true }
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
  const thumbFile = path.join(THUMB_DIR, `${id}.jpg`)
  if (!imageUrl) {
    for (const ext of ['png', 'jpg', 'webp']) {
      if (await exists(path.join(THUMB_DIR, `${id}.${ext}`))) { imageUrl = `/auto/${id}.${ext}`; break }
    }
  }
  if (!imageUrl) {
    const og = meta(page.html, 'og:image') || meta(page.html, 'twitter:image')
    if (og) imageUrl = new URL(og, page.finalUrl || href).toString()
  }
  if (!imageUrl && SCREENSHOTS && !DRY_RUN) {
    await mkdir(THUMB_DIR, { recursive: true })
    if (await screenshot(href, thumbFile)) imageUrl = `/auto/${id}.jpg`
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
  const config = await loadConfig()
  console.log(`Syncing deployed projects for ${config.owners.join(', ')}${PAT ? ' (incl. private repos)' : ' (public repos)'}`)
  MANUAL = await manualKeys()
  const { ids: manualIds, hosts: manualHosts } = MANUAL
  const previous = JSON.parse(await readFile(OUT_JSON, 'utf8').catch(() => '[]'))
  const pinned = new Map(Object.entries(config.repos).map(([k, v]) => [k.toLowerCase(), v]))

  const repos = (await listRepos(config.owners)).filter(
    (r) => !r.fork && !r.archived && !SKIP.has(r.name),
  )
  // Pinned repos the listing missed (private without a token, or another owner)
  for (const fullName of Object.keys(config.repos)) {
    if (repos.some((r) => r.full_name.toLowerCase() === fullName.toLowerCase())) continue
    const repo = await gh(`/repos/${fullName}`, { allow404: true }).catch(() => null)
    repos.push(repo || { full_name: fullName, name: fullName.split('/')[1], topics: [], _unreadable: true })
  }

  const entries = []
  for (const repo of repos) {
    const topics = repo.topics || []
    const pin = pinned.get(repo.full_name.toLowerCase())
    if (topics.includes('hide-from-portfolio') && !pin) continue

    let deployment = null
    if (!repo._unreadable) deployment = await productionDeployment(repo).catch(() => null)
    if (!deployment && !pin && !topics.includes('portfolio')) continue

    const manifest = repo._unreadable ? {} : await readManifest(repo).catch(() => ({}))
    // portfolio.config.json in this repo wins over the project's own portfolio.json
    const merged = { ...manifest, ...(pin || {}) }
    if (merged.hide) continue

    const tag = pin ? 'pinned' : deployment ? 'deployed' : 'portfolio topic'
    console.log(`• ${repo.full_name} (${tag})`)
    let entry = repo._unreadable
      ? null
      : await buildEntry(repo, deployment, merged).catch((e) => {
          console.warn(`  ! ${e.message}`)
          return null
        })
    if (!entry && pin) {
      // Can't read the repo or reach the site right now: keep the last good card
      const id = merged.id || repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const prev = previous.find((p) => p.id === id)
      // Card fields set in portfolio.config.json always apply, even over a saved card
      const fromConfig = Object.fromEntries(
        Object.entries({
          title: merged.title, category: merged.category,
          group: VALID_GROUPS.has(merged.group) ? merged.group : undefined,
          description: merged.description, imageUrl: merged.image, imageAlt: merged.imageAlt,
          featured: merged.featured, href: merged.href, year: merged.year,
          status: merged.status, tags: merged.tags,
        }).filter(([, v]) => v !== undefined),
      )
      if (prev) {
        console.log(`  - not reachable, keeping the previous card`)
        entry = { ...prev, ...fromConfig, _sortKey: repo.pushed_at || '' }
      } else if (merged.title && merged.href && merged.description) {
        console.log(`  - not reachable, building the card from portfolio.config.json`)
        entry = {
          id, category: 'Web App', group: 'Personal Tool', imageUrl: null,
          imageAlt: `${merged.title} — ${merged.description.split('.')[0]}`,
          featured: false, year: new Date().getFullYear(), status: 'live', tags: [],
          ...fromConfig, _sortKey: '',
        }
      }
    }
    if (entry?.duplicate) {
      console.log(`  - already listed by hand in projects.ts, skipping`)
      continue
    }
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
