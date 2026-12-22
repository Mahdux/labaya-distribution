import { getCatalogue, getPage } from '@/v2/lire'
import { Accueil, questionsAccueil } from '../../_ui/accueil/Accueil'
import { contexte } from '../../_ui/shared/langue'
import { faq, JsonLd, metaPage, organisation } from '../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('accueil')
export default async function Page() {
  const { langue } = await contexte()
  const [t, { fiches }] = await Promise.all([getPage('accueil', langue), getCatalogue(langue)])
  return (
    <>
      <JsonLd graph={[...(await organisation()), faq(questionsAccueil(t, fiches))]} />
      <Accueil />
    </>
  )
}
