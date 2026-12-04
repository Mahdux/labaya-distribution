import { handleLeadForm } from '@/lib/forms/handler'
import { quoteSchema } from '@/lib/forms/schemas'

export async function POST(request: Request) {
  return handleLeadForm(request, {
    schema: quoteSchema,
    rateKey: 'quote',
    save: async (data, payload) => {
      // On ne lie un produit du catalogue que s'il existe et est publié.
      const items = await Promise.all(
        data.items.map(async ({ productId, productName, quantity }) => {
          let product: number | undefined
          if (productId) {
            const found = await payload.find({
              collection: 'products',
              where: { id: { equals: productId } },
              limit: 1,
              depth: 0,
              overrideAccess: false,
            })
            product = found.docs[0]?.id
          }
          return { product, productName, quantity }
        }),
      )

      await payload.create({
        collection: 'quote-requests',
        data: {
          status: 'new',
          locale: data.locale,
          company: data.company,
          contactName: data.contactName,
          email: data.email,
          phone: data.phone,
          city: data.city,
          activityType: data.activityType,
          message: data.message,
          items,
        },
      })
    },
  })
}
