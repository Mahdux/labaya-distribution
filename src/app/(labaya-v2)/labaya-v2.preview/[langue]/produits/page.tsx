import { getCatalogue } from '@/v2/lire'
import { Catalogue } from '../../../_ui/catalogue/Catalogue'
import { contexte } from '../../../_ui/shared/langue'
import { JsonLd, listeProduits, metaPage } from '../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('produits')
export default async function Page() {
  const { langue } = await contexte()
  return (
    <>
      <JsonLd graph={[await listeProduits(await getCatalogue(langue))]} />
      <Catalogue />
    </>
  )
}
