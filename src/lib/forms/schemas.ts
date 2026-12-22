import { z } from 'zod'

const text = (max: number) => z.string().trim().max(max)
const required = (max: number) => text(max).min(1)

const common = {
  locale: z.enum(['fr', 'ar']).default('fr'),
  company: required(120),
  contactName: required(100),
  email: z.string().trim().toLowerCase().max(160).pipe(z.email()),
  phone: text(40).optional(),
  // Honeypot : un humain ne voit pas ce champ, un robot le remplit.
  hp: z.string().max(0).optional(),
  turnstileToken: text(2048).optional(),
}

export const quoteSchema = z
  .object({
  ...common,
  city: text(100).optional(),
  activityType: z.enum(['foodservice', 'retail', 'wholesale', 'industry', 'other']).optional(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive().optional(),
        productName: required(120),
        quantity: text(60).optional(),
      }),
    )
    .max(25),
  message: text(3000).optional(),
  })
  // Page Professionnels : la demande est décrite dans le message, sans liste de produits.
  .refine((d) => d.items.length > 0 || d.message, { path: ['items'] })

export const partnershipSchema = z.object({
  ...common,
  website: text(200).optional(),
  partnershipType: z.enum(['reseller', 'distribution', 'supplier', 'export', 'other']),
  message: required(3000),
})

export const newsletterSchema = z.object({
  locale: common.locale,
  email: common.email,
  hp: common.hp,
  turnstileToken: common.turnstileToken,
})

export const contactSchema = z.object({
  locale: common.locale,
  contactName: common.contactName,
  email: common.email,
  phone: common.phone,
  subject: text(120).optional(),
  message: required(3000),
  hp: common.hp,
  turnstileToken: common.turnstileToken,
})

export type QuoteInput = z.infer<typeof quoteSchema>
export type PartnershipInput = z.infer<typeof partnershipSchema>
