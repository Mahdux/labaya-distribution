import { handleLeadForm } from '@/lib/forms/handler'
import { partnershipSchema } from '@/lib/forms/schemas'

export async function POST(request: Request) {
  return handleLeadForm(request, {
    schema: partnershipSchema,
    rateKey: 'partnership',
    save: async (data, payload) => {
      await payload.create({
        collection: 'partnership-requests',
        data: {
          status: 'new',
          locale: data.locale,
          company: data.company,
          contactName: data.contactName,
          email: data.email,
          phone: data.phone,
          website: data.website,
          partnershipType: data.partnershipType,
          message: data.message,
        },
      })
    },
  })
}
