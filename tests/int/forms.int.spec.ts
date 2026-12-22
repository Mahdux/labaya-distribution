import { describe, expect, it } from 'vitest'

import { partnershipSchema, quoteSchema } from '@/lib/forms/schemas'
import { rateLimit } from '@/lib/forms/rateLimit'
import { slugify } from '@/lib/slugify'

describe('slugify', () => {
  it('retire les accents et normalise', () => {
    expect(slugify('Fraises surgelées & Mûres !')).toBe('fraises-surgelees-mures')
  })
  it('renvoie une chaîne vide pour un texte uniquement arabe', () => {
    expect(slugify('فواكه مجمدة')).toBe('')
  })
})

describe('quoteSchema', () => {
  const valid = {
    company: 'Hôtel',
    contactName: 'Sami',
    email: ' Sami@Example.COM ',
    items: [{ productName: 'Fraises', quantity: '200 kg' }],
  }

  it('accepte une demande valide et normalise l’email', () => {
    const r = quoteSchema.safeParse(valid)
    expect(r.success).toBe(true)
    expect(r.success && r.data.email).toBe('sami@example.com')
    expect(r.success && r.data.locale).toBe('fr')
  })

  it('refuse une demande sans produit', () => {
    expect(quoteSchema.safeParse({ ...valid, items: [] }).success).toBe(false)
  })

  it('accepte une demande sans produit quand un message l’explique (page Professionnels)', () => {
    expect(quoteSchema.safeParse({ ...valid, items: [], message: '30 kg de brocolis par semaine' }).success).toBe(true)
  })

  it('refuse plus de 25 lignes produits', () => {
    const items = Array.from({ length: 26 }, () => ({ productName: 'x' }))
    expect(quoteSchema.safeParse({ ...valid, items }).success).toBe(false)
  })

  it('refuse un honeypot rempli', () => {
    expect(quoteSchema.safeParse({ ...valid, hp: 'bot' }).success).toBe(false)
  })
})

describe('partnershipSchema', () => {
  it('exige un type et un message', () => {
    const r = partnershipSchema.safeParse({ company: 'A', contactName: 'B', email: 'a@b.tn' })
    expect(r.success).toBe(false)
  })
})

describe('rateLimit', () => {
  it('bloque au-delà de la limite', () => {
    const key = `test-${Math.random()}`
    const results = Array.from({ length: 4 }, () => rateLimit(key, 3, 60_000))
    expect(results).toEqual([true, true, true, false])
  })
})
