import { Societe } from '../../_ui/societe/Societe'
import { JsonLd, organisation, metaPage } from '../../_ui/shared/seo'
export const metadata = metaPage('societe')
export default function Page() {
  return (
    <>
      <JsonLd graph={organisation()} />
      <Societe />
    </>
  )
}
