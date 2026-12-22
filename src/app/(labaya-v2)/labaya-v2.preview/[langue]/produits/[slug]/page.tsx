import { notFound } from 'next/navigation'
import { getCatalogue } from '@/v2/lire'
import { ProductDetail } from '../../../../_ui/produit/ProductDetail'
import { contexte } from '../../../../_ui/shared/langue'
import { metaProduit } from '../../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
type Props = { params: Promise<{ slug: string }> }

// Un produit ajouté après la mise en ligne reçoit sa page à la première visite.
// Un produit inconnu passe par notFound() : c'est la page 404 de la V2 qui s'affiche.
export async function generateStaticParams() {
  return (await getCatalogue('fr')).fiches.map(({ slug }) => ({ slug }))
}
const lireFiche = async ({ params }: Props) => {
  const { slug } = await params
  const { langue } = await contexte()
  return (await getCatalogue(langue)).fiches.find((f) => f.slug === slug)
}
export async function generateMetadata(props: Props) {
  const fiche = await lireFiche(props)
  return fiche ? metaProduit(fiche) : {}
}
export default async function Page(props: Props) {
  const fiche = await lireFiche(props)
  if (!fiche) notFound()
  return <ProductDetail fiche={fiche} />
}
