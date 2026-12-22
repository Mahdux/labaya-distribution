import { Societe } from '../../../_ui/societe/Societe'
import { JsonLd, metaPage, organisation } from '../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('societe')
export default async function Page() {
  return (
    <>
      <JsonLd graph={await organisation()} />
      <Societe />
    </>
  )
}
