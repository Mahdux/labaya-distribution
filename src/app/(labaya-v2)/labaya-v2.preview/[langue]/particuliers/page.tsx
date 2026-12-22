import { Particuliers } from '../../../_ui/particuliers/Particuliers'
import { metaPage } from '../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('particuliers')
export default function Page() {
  return <Particuliers />
}
