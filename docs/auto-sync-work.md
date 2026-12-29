# Auto-updating the Work section

> **The new site no longer reads this job's output.** It shows `src/data/work.json`, which the control center's Publish button writes. The job still runs and still updates `projects.generated.json`, but nothing displays that file. It can be switched off once the control center is live.

The **Sync deployed projects** workflow (`.github/workflows/sync-projects.yml`) runs every 3 hours, and you can also start it by hand from the Actions tab. It:

1. Lists your GitHub repos and keeps the ones with a successful **Production** deployment. Vercel records one on GitHub every time it deploys to production.
2. Builds a card for each one from the repo and the live site: title, description, tech tags, live URL and thumbnail.
3. Writes `src/data/projects.generated.json` (plus any screenshots in `public/auto/`) and commits to `main` if anything changed. Vercel then redeploys the portfolio.

Hand-written entries in `src/data/projects.ts` always win. If an auto-found project has the same id or domain as one of them, the auto version is dropped. New auto projects appear above the curated list, newest first.

## Pinned repos and other owners (`portfolio.config.json`)

`portfolio.config.json` in this repo sets which GitHub accounts are scanned (`owners`: currently `kshitijpoudyal` and `yalaitsolutions`). It also lists **pinned** repos that always appear, whether or not the sync can see their deployments. Each pinned entry can set any card field (`title`, `group`, `category`, `description`, `tags`, `href`, `image`, `featured`, `year`). Those fields win over the project's own `portfolio.json`.

Pinned repos are built for private and organization repos. Without a `PORTFOLIO_TOKEN` the sync can't read them, so it keeps their last good card, or builds the card from the config. They never disappear just because a token is missing. Put pinned thumbnails in `public/auto/` and point `image` at them.

To add another private or client project, add a line under `repos`.

## Controlling what shows up (in each project repo)

| Want to… | Do this |
|---|---|
| Hide a deployed repo | Add the topic `hide-from-portfolio` |
| Show a repo that isn't on Vercel | Add the topic `portfolio` and set the repo's **Website** field |
| Pick the filter tab | Add the topic `client-work`, `public-product` or `personal-tool` (default: Personal Tool) |
| Feature it on the home page | Add the topic `featured` |
| Use your custom domain as the link | Set the repo's **Website** field (otherwise the `*.vercel.app` URL is used) |
| Control the card text and tags | Set the repo description and topics (topics like `react` or `supabase` become tags) |

For full control, add a `portfolio.json` at the project's repo root. Every field is optional:

```json
{
  "title": "Sweet Crumb Bakery",
  "description": "Online ordering for a neighbourhood bakery.",
  "category": "E-Commerce",
  "group": "Client Work",
  "featured": true,
  "tags": ["React", "Tailwind CSS", "Stripe Integration"],
  "image": "https://bakery.example.com/og.png",
  "href": "https://bakery.example.com",
  "hide": false
}
```

**Thumbnails:** the card uses `image` from `portfolio.json` if you set one, otherwise the site's `og:image`. If neither exists, the workflow takes a 1280×720 screenshot of the live site once and saves it to `public/auto/<id>.jpg`. To refresh a screenshot, delete that file.

## Optional setup

- **Private repos:** create a fine-grained personal access token with read-only *Metadata*, *Contents* and *Deployments* on all your repos. Save it in this repo as the Actions secret `PORTFOLIO_TOKEN`. Without it, only public repos are scanned.
- **Instant updates instead of waiting up to 3 hours:** in a project repo, add this workflow (it needs a `PORTFOLIO_DISPATCH_TOKEN` secret: a fine-grained token with *Contents: read and write* on `kshitij-studio`):

  ```yaml
  # .github/workflows/notify-portfolio.yml
  name: Notify portfolio
  on: deployment_status
  jobs:
    notify:
      if: github.event.deployment_status.state == 'success' && github.event.deployment.environment == 'Production'
      runs-on: ubuntu-latest
      steps:
        - run: |
            curl -sf -X POST \
              -H "Authorization: Bearer ${{ secrets.PORTFOLIO_DISPATCH_TOKEN }}" \
              -H "Accept: application/vnd.github+json" \
              https://api.github.com/repos/kshitijpoudyal/kshitij-studio/dispatches \
              -d '{"event_type":"project-deployed"}'
  ```

## Running it locally

```bash
GITHUB_TOKEN=$(gh auth token) DRY_RUN=1 node scripts/sync-projects.mjs
```
