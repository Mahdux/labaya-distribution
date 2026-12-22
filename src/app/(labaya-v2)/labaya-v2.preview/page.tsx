import { getCatalogue, getPage } from '@/v2/lire'
import { Accueil, questionsAccueil } from '../_ui/accueil/Accueil'
import { faq, JsonLd, metaPage, organisation } from '../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('accueil')
export default async function Page() {
  const [t, { fiches }] = await Promise.all([getPage('accueil'), getCatalogue()])
  return (
    <>
      <JsonLd graph={[...(await organisation()), faq(questionsAccueil(t, fiches))]} />
      <Accueil />
    </>
  )
}
