import Contact from '../components/Contact'
import { usePageMeta } from '../lib/usePageMeta'

export default function ContactPage() {
  usePageMeta('Contact', 'Tell Kshitij Studio about the website or app you would like to build.')
  return <Contact page />
}
