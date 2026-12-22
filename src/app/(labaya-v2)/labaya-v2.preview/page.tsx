import { Accueil, questionsAccueil } from '../_ui/accueil/Accueil'
import { faq, JsonLd, metaPage, organisation } from '../_ui/shared/seo'
export const metadata = metaPage('accueil')
export default function Page() {
  return (
    <>
      <JsonLd graph={[...organisation(), faq(questionsAccueil)]} />
      <Accueil />
    </>
  )
}
