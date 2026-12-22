import { getPage } from '@/v2/lire'
import { ContactPage } from '../../../_ui/contact/Contact'
import { contexte } from '../../../_ui/shared/langue'
import { faq, JsonLd, metaPage } from '../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
export const generateMetadata = () => metaPage('contact')
export default async function Page() {
  const t = await getPage('contact', (await contexte()).langue)
  return (
    <>
      <JsonLd graph={[faq(t.faq.liste)]} />
      <ContactPage />
    </>
  )
}
