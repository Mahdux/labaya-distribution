import { Accueil } from '../../_ui/accueil/Accueil'
import { metaPage } from '../../_ui/shared/seo'
export const metadata = metaPage('accueil')
export default function Page() {
  return <Accueil plate={2} />
}
