import { Professionnels } from '../../../_ui/professionnels/Professionnels'
import { metaPage } from '../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('professionnels')
export default function Page() {
  return <Professionnels />
}
