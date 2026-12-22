import { describe, expect, it } from 'vitest'

import { ACCUEIL, adresseV2, lienSite } from '@/v2/adresses'
import { completerPage, lirePage } from '@/v2/champs'
import { catalogueOrigine } from '@/v2/origine/catalogue'
import { pages } from '@/v2/pages'

describe('adresseV2 : anciennes adresses de la V1', () => {
  it.each([
    ['/', ACCUEIL],
    ['/fr', ACCUEIL],
    ['/ar', ACCUEIL],
    ['/fr/produits', `${ACCUEIL}/produits`],
    ['/ar/produits/fraises', `${ACCUEIL}/produits/fraises-surgelees`],
    ['/fr/produits/nouveau', `${ACCUEIL}/produits/nouveau`],
    ['/fr/recettes/tarte', `${ACCUEIL}/recettes/tarte`],
    ['/fr/espace-pro/devis', `${ACCUEIL}/contact?demande=devis#formulaire`],
    ['/fr/a-propos', `${ACCUEIL}/societe`],
    ['/fr/nexiste-pas', ACCUEIL],
  ])('%s → %s', (v1, v2) => expect(adresseV2(v1)).toBe(v2))

  it('laisse la désinscription de la newsletter et la V2 tranquilles', () => {
    expect(adresseV2('/fr/newsletter/desinscription')).toBeNull()
    expect(adresseV2(`${ACCUEIL}/produits`)).toBeNull()
  })
})

describe('lienSite', () => {
  it('complète les liens du site seulement', () => {
    expect(lienSite('/produits#fruits')).toBe(`${ACCUEIL}/produits#fruits`)
    expect(lienSite('/')).toBe(ACCUEIL)
    expect(lienSite('https://exemple.tn')).toBe('https://exemple.tn')
    expect(lienSite('tel:+21671000000')).toBe('tel:+21671000000')
  })
})

describe('pages du back-office', () => {
  const semeur = { photo: async () => 1, lien: async () => 1 }

  it.each(Object.entries(pages))('%s : vide, la page garde ses textes d’origine', (_, page) => {
    expect(() => lirePage(page as never, null, { photo: () => null } as never)).not.toThrow()
  })

  it.each(Object.entries(pages))('%s : une page remplie n’est pas remplie une deuxième fois', async (_, page) => {
    const premier = await completerPage(page as never, {}, semeur)
    expect(premier?.ajouts).toBeGreaterThan(0)
    expect(await completerPage(page as never, premier!.data as never, semeur)).toBeNull()
  })

  it('un certificat sans image n’est pas affiché avec l’image d’un autre', () => {
    const image = { src: '/x.webp', width: 1, height: 1, alt: '' }
    const outils = { photo: (v: unknown) => (v ? image : null) }
    const liste = [{ nom: 'HACCP' }, { nom: 'ISO', image: 1 }]
    const t = lirePage(pages.societe, { certifications: { liste } }, outils as never)
    expect(t.certifications.liste.map((c) => c.nom)).toEqual(['ISO'])
  })

  it('chaque produit d’origine a une adresse unique', () => {
    const slugs = catalogueOrigine.fiches.map((f) => f.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})
