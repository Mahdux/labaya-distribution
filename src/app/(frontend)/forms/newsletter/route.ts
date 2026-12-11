import { handleLeadForm } from '@/lib/forms/handler'
import { newsletterSchema } from '@/lib/forms/schemas'

export async function POST(request: Request) {
  return handleLeadForm(request, {
    schema: newsletterSchema,
    rateKey: 'newsletter',
    save: async (data, payload) => {
      // Adresse déjà inscrite : même réponse qu'une inscription, sans doublon ni information divulguée.
      const existing = await payload.count({ collection: 'newsletter-subscribers', where: { email: { equals: data.email } } })
      if (existing.totalDocs) return
      await payload.create({ collection: 'newsletter-subscribers', data: { email: data.email, locale: data.locale } })
    },
  })
}
