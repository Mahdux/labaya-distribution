import { notFound } from 'next/navigation'
import { ProductDetail } from '../../../_ui/produit/ProductDetail'
import { metaProduit } from '../../../_ui/shared/seo'
import { adresseProduit, ficheByAdresse, fiches } from '../../../_ui/produit/fiches'

// Un produit inconnu passe par notFound() : c'est la page 404 de la V2 qui s'affiche.
export function generateStaticParams() {
  return fiches.map((f) => ({ slug: adresseProduit(f.id) }))
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const fiche = ficheByAdresse((await params).slug)
  return fiche ? metaProduit(fiche) : {}
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const fiche = ficheByAdresse((await params).slug)
  if (!fiche) notFound()
  return <ProductDetail fiche={fiche} />
}
