import { handleLeadForm } from '@/lib/forms/handler'
import { newsletterSchema } from '@/lib/forms/schemas'

export async function POST(request: Request) {
  return handleLeadForm(request, {
    schema: newsletterSchema,
    rateKey: 'newsletter',
    save: async (data, payload) => {
      // Adresse déjà connue : même réponse qu'une inscription (rien n'est divulgué) ;
      // une personne désinscrite qui se réinscrit repasse au statut « Inscrit ».
      const { docs } = await payload.find({
        collection: 'newsletter-subscribers',
        where: { email: { equals: data.email } },
        limit: 1,
        overrideAccess: true,
      })
      const existing = docs[0]
      if (existing) {
        if (existing.status === 'unsubscribed') {
          await payload.update({
            collection: 'newsletter-subscribers',
            id: existing.id,
            data: { status: 'subscribed', unsubscribedAt: null, locale: data.locale },
            overrideAccess: true,
          })
        }
        return
      }
      await payload.create({
        collection: 'newsletter-subscribers',
        data: { email: data.email, locale: data.locale, status: 'subscribed' },
        overrideAccess: true,
      })
    },
  })
}
