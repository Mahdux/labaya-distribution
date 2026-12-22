import { getCatalogue } from '@/v2/lire'
import { Recettes } from '../../_ui/recettes/Recettes'
import { JsonLd, listeRecettes, metaPage } from '../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('recettes')
export default async function Page() {
  return (
    <>
      <JsonLd graph={[listeRecettes(await getCatalogue())]} />
      <Recettes />
    </>
  )
}
