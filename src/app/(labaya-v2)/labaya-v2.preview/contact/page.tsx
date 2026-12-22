import { ContactPage, questionsContact } from '../../_ui/contact/Contact'
import { faq, JsonLd, metaPage } from '../../_ui/shared/seo'
export const metadata = metaPage('contact')
export default function Page() {
  return (
    <>
      <JsonLd graph={[faq(questionsContact)]} />
      <ContactPage />
    </>
  )
}
