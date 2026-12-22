import { Recettes } from '../../_ui/recettes/Recettes'
import { JsonLd, listeRecettes, metaPage } from '../../_ui/shared/seo'
export const metadata = metaPage('recettes')
export default function Page() {
  return (
    <>
      <JsonLd graph={[listeRecettes()]} />
      <Recettes />
    </>
  )
}
