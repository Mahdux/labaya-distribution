import { handleLeadForm } from '@/lib/forms/handler'
import { contactSchema } from '@/lib/forms/schemas'

export async function POST(request: Request) {
  return handleLeadForm(request, {
    schema: contactSchema,
    rateKey: 'contact',
    save: async (data, payload) => {
      await payload.create({
        collection: 'contact-messages',
        data: {
          contactName: data.contactName,
          email: data.email,
          phone: data.phone || undefined,
          subject: data.subject,
          message: data.message,
          locale: data.locale,
          status: 'new',
        },
        overrideAccess: true,
      })
    },
  })
}
