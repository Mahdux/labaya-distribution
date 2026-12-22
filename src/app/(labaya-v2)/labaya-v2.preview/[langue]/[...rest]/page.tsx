import { notFound } from 'next/navigation'
// Toute adresse inconnue de la V2 affiche sa page 404 (et non celle de Next.js).
export default function CatchAll() {
  notFound()
}
