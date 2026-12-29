import file from './work.json'

/** Written by the control center's Publish button. Array order is display order. */
export type Group = 'Public Product' | 'Personal Tool' | 'Client Work'

export interface Project {
  id: string
  title: string
  summary: string
  description: string | null
  group: Group
  category: string
  href: string | null
  image: { src: string; alt: string; width: number; height: number } | null
  accent: string | null
  tags: string[]
  year: number
  featured: boolean
}

export const projects = file.projects as Project[]
export const findProject = (id?: string) => projects.find((p) => p.id === id)
export const accentOf = (p: Project) => p.accent ?? '#6f5a96'

export const groupLabel: Record<Group, string> = {
  'Client Work': 'Client work',
  'Public Product': 'My products',
  'Personal Tool': 'Personal tools',
}
export const madeFor: Record<Group, string> = {
  'Client Work': 'for a client',
  'Public Product': 'one of my products',
  'Personal Tool': 'a tool for myself',
}
/** Only the groups that have something in them, in the order they first appear. */
export const groups = [...new Set(projects.map((p) => p.group))]

export type Filter = 'All' | Group
export const matches = (p: Project, f: Filter) => f === 'All' || p.group === f
