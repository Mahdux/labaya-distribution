import type { Metadata } from 'next'

import { ContactPrototypes } from './ContactPrototypes'

// Prototype de travail (à supprimer après le choix) : hors index.
export const metadata: Metadata = { title: 'Prototype — Contact', robots: { index: false, follow: false } }

export default function Page() {
  return <ContactPrototypes />
}
