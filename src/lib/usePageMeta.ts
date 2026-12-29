import { useEffect } from 'react'

const fallback = document.querySelector('meta[name=description]')?.getAttribute('content') ?? ''

export function usePageMeta(title: string | null, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Kshitij Studio` : 'Kshitij Studio: websites and apps for everyday life'
    document.querySelector('meta[name=description]')?.setAttribute('content', description ?? fallback)
  }, [title, description])
}
