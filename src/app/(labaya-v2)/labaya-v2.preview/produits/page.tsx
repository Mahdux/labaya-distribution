import { Catalogue } from '../../_ui/catalogue/Catalogue'
import { JsonLd, listeProduits, metaPage } from '../../_ui/shared/seo'
export const metadata = metaPage('produits')
export default function Page() {
  return (
    <>
      <JsonLd graph={[listeProduits()]} />
      <Catalogue />
    </>
  )
}
