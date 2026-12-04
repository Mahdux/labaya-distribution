import { notFound } from 'next/navigation'

// Toute URL inconnue sous /fr ou /ar affiche la page 404 traduite (et non celle de Next.js).
export default function CatchAll() {
  notFound()
}
