import type { Project } from '../types'
import generated from './projects.generated.json'

/**
 * Hand-curated projects. These always win: if an auto-synced project has the
 * same id or the same domain, the entry here is used instead.
 */
const manualProjects: Project[] = [
  {
    id: 'recipe-page',
    title: 'Recipe Page',
    category: 'Web App',
    group: 'Public Product',
    description:
      'Add recipes and build a weekly meal schedule. Built for home cooks who want a clean, organized way to plan their week.',
    imageUrl: '/recipe-page-thumbnail.png',
    imageAlt: 'Recipe Page — clean recipe management and weekly meal scheduling interface',
    featured: true,
    href: 'https://recipe.kshitijstudio.com',
    year: 2024,
    status: 'live',
    tags: ['React', 'Tailwind CSS', 'Firebase'],
  },
  {
    id: 'hustle-books',
    title: 'Hustle Books',
    category: 'Fintech',
    group: 'Public Product',
    description:
      'Track expenses, taxes, and income across multiple side hustles. Built for freelancers and creators who want simple financial clarity.',
    imageUrl:
      '/hustle-books-thumbnail.png',
    imageAlt: 'Hustle Books — expense tracking and income dashboard for side hustles',
    featured: true,
    href: 'https://hustlebooks.kshitijstudio.com',
    year: 2024,
    status: 'live',
    tags: ['React', 'Tailwind CSS', 'Supabase'],
  },
  {
    id: 'wedding-budget-planner',
    title: 'Wedding Budget Planner',
    category: 'Personal Tool',
    group: 'Personal Tool',
    description:
      'Plan and manage a wedding budget with real-time allocation tracking. Handles the complexity of event finances without the overwhelm.',
    imageUrl: null,
    imageAlt: 'Wedding Budget Planner — real-time event budget allocation tool',
    featured: false,
    href: 'https://weddingbudget.kshitijstudio.com',
    year: 2023,
    status: 'live',
    tags: ['React', 'Tailwind CSS', 'Firebase'],
  },
  {
    id: 'review-club',
    title: 'Review Club',
    category: 'Personal Tool',
    group: 'Personal Tool',
    description:
      'Track review products, pending reviews, and refunds. Keeps the entire review lifecycle organized and easy to act on.',
    imageUrl: '/amazon-review-thumbnail.png',
    imageAlt: 'Review Club — review lifecycle tracking and management dashboard',
    featured: false,
    href: 'https://reviewclub.kshitijstudio.com',
    year: 2023,
    status: 'live',
    tags: ['React', 'Tailwind CSS'],
  },
  {
    id: 'peak-paw-chew',
    title: 'PeakPawChew',
    category: 'E-Commerce',
    group: 'Client Work',
    description:
      'Full e-commerce experience for a premium dog chew brand. Clean product catalog, cart, and checkout designed to build brand trust and drive conversions.',
    imageUrl: '/peak-paw-chew-thumbnail.png',
    imageAlt: 'PeakPawChew — premium dog chew brand e-commerce storefront',
    featured: true,
    href: 'https://peakpawschew.com',
    year: 2024,
    status: 'live',
    tags: ['React', 'Tailwind CSS', 'Stripe Integration'],
  },
  {
  id: 'new-special-eyebrows-beauty',
  title: 'New Special Eyebrows & Beauty',
  category: 'Service Business',
  group: 'Client Work',
  description:
    'Elegant beauty salon website for a threading and skincare studio. Designed to showcase services, pricing, brand trust, and online booking in a polished, high-conversion experience.',
  imageUrl: '/new-special-eyebrows-beauty-thumbnail.png',
  imageAlt: 'New Special Eyebrows & Beauty — beauty salon website with premium booking experience',
  featured: true,
  href: 'https://new-special-eyebrows-and-beauty.vercel.app/',
  year: 2025,
  status: 'live',
  tags: ['React', 'Tailwind CSS', 'Booking Flow'],
},
]

/**
 * Projects picked up automatically from Production deployments on GitHub
 * (written by scripts/sync-projects.mjs via the "Sync deployed projects" workflow).
 * Newest deployments come first, followed by the hand-curated list.
 */
const hostOf = (href: string | null) => {
  try {
    return href ? new URL(href).hostname.replace(/^www\./, '') : null
  } catch {
    return null
  }
}
const manualIds = new Set(manualProjects.map((p) => p.id))
const manualHosts = new Set(manualProjects.map((p) => hostOf(p.href)).filter(Boolean))
const autoProjects = (generated as unknown as Project[]).filter(
  (p) => !manualIds.has(p.id) && !manualHosts.has(hostOf(p.href)),
)

export const projects: Project[] = [...autoProjects, ...manualProjects]
