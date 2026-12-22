import { describe, expect, it } from 'vitest'

import { ACCUEIL, adresses, adresseV2, lienSite } from '@/v2/adresses'
import { completerPage, lirePage } from '@/v2/champs'
import { ligneArabe } from '@/app/(labaya-v2)/_ui/produit/pdf-arabe'
import { compter } from '@/v2/langue'
import { textesArabes } from '@/v2/origine/arabe-textes'
import { lieuxArabes, stores, villesProches, zones } from '@/v2/origine/magasins'
import { UI } from '@/v2/ui'
import { nutritionArabe, produitsArabe, recettesArabe } from '@/v2/origine/arabe'
import { catalogueOrigine } from '@/v2/origine/catalogue'
import { pages } from '@/v2/pages'

describe('adresseV2 : anciennes adresses de la V1', () => {
  it.each([
    ['/', ACCUEIL],
    ['/fr', ACCUEIL],
    ['/ar', `${ACCUEIL}/ar`],
    ['/fr/produits', `${ACCUEIL}/produits`],
    ['/ar/produits/fraises', `${ACCUEIL}/ar/produits/fraises-surgelees`],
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
    expect(lienSite('/produits#fruits', 'fr')).toBe(`${ACCUEIL}/produits#fruits`)
    expect(lienSite('/produits#fruits', 'ar')).toBe(`${ACCUEIL}/ar/produits#fruits`)
    expect(lienSite('/', 'fr')).toBe(ACCUEIL)
    expect(lienSite('/?produits=1', 'ar')).toBe(`${ACCUEIL}/ar?produits=1`)
    expect(lienSite('https://exemple.tn', 'ar')).toBe('https://exemple.tn')
    expect(lienSite('tel:+21671000000', 'ar')).toBe('tel:+21671000000')
  })
})

describe('pages du back-office', () => {
  const semeur = { photo: async () => 1, lien: async () => 1 }

  it.each(Object.entries(pages))('%s : vide, la page garde ses textes d’origine', (_, page) => {
    expect(() => lirePage(page as never, null, { photo: () => null, texte: (t: string) => t } as never)).not.toThrow()
  })

  it.each(Object.entries(pages))('%s : une page remplie n’est pas remplie une deuxième fois', async (_, page) => {
    const premier = await completerPage(page as never, {}, semeur)
    expect(premier?.ajouts).toBeGreaterThan(0)
    expect(await completerPage(page as never, premier!.data as never, semeur)).toBeNull()
  })

  it('un certificat sans image n’est pas affiché avec l’image d’un autre', () => {
    const image = { src: '/x.webp', width: 1, height: 1, alt: '' }
    const outils = { photo: (v: unknown) => (v ? image : null), texte: (t: string) => t }
    const liste = [{ nom: 'HACCP' }, { nom: 'ISO', image: 1 }]
    const t = lirePage(pages.societe, { certifications: { liste } }, outils as never)
    expect(t.certifications.liste.map((c) => c.nom)).toEqual(['ISO'])
  })

  it('chaque produit d’origine a une adresse unique', () => {
    const slugs = catalogueOrigine.fiches.map((f) => f.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe('textes arabes du catalogue', () => {
  it('chaque produit a tous ses textes en arabe', () => {
    expect(Object.keys(produitsArabe).map((id) => adresses[id])).toEqual(catalogueOrigine.fiches.map((f) => f.slug))
    for (const [i, a] of Object.values(produitsArabe).entries()) {
      const f = catalogueOrigine.fiches[i]
      expect(a.lead.length, f.name).toBeLessThanOrEqual(240)
      expect(Boolean(a.description), f.name).toBe(Boolean(f.description))
      expect(a.conseils?.length, f.name).toBe(f.conseils?.length)
      expect(a.idee?.ingredients.length, f.name).toBe(f.idee?.ingredients.length)
      expect(a.idee?.steps.length, f.name).toBe(f.idee?.steps.length)
      expect(f.nutrition.every((n) => nutritionArabe[n.label]), f.name).toBe(true)
    }
  })

  it('chaque recette a les mêmes lignes dans les deux langues', () => {
    for (const r of catalogueOrigine.recettes) {
      const a = recettesArabe[r.slug]
      expect(a.title.endsWith(a.accent), r.slug).toBe(true)
      expect(a.ingredients.length, r.slug).toBe(r.ingredients.length)
      expect(a.steps.length, r.slug).toBe(r.steps.length)
    }
  })
})

describe('version arabe complète', () => {
  it('chaque texte d’origine des pages a sa traduction, avec les mêmes signes', () => {
    // L'arabe remplace l'accord {surgele} par un pronom {pronom}. Doré, gras, liens, retours à la ligne et mots à remplacer : les mêmes des deux côtés.
    const signes = (t: string) => [
      (t.match(/\*\*/g) ?? []).length,
      (t.replace(/\*\*/g, '').match(/\*/g) ?? []).length,
      (t.match(/\n/g) ?? []).length,
      ...(t.match(/\]\([^)]+\)/g) ?? []).sort(),
      ...(t.match(/\{\w+\}/g) ?? []).filter((m) => m !== '{pronom}' && m !== '{surgele}').sort(),
    ]
    const manquants: string[] = []
    const texte = (t: string) => {
      if (!t) return t
      if (!textesArabes[t]) manquants.push(t)
      else expect(signes(textesArabes[t]), t).toEqual(signes(t))
      return t
    }
    for (const page of Object.values(pages)) lirePage(page as never, null, { photo: () => null, texte } as never)
    expect(manquants).toEqual([])
  })

  it('l’interface a les mêmes textes dans les deux langues', () => {
    const pluriel = (o: object) => 'other' in o
    const comparer = (fr: unknown, ar: unknown, chemin: string) => {
      if (typeof fr === 'string') {
        expect(typeof ar === 'string' && ar.trim().length > 0, chemin).toBe(true)
        expect((ar as string).match(/\{\w+\}/g)?.sort() ?? [], chemin).toEqual(fr.match(/\{\w+\}/g)?.sort() ?? [])
      } else if (pluriel(fr as object)) expect(ar, chemin).toHaveProperty('other')
      else {
        expect(Object.keys(ar as object), chemin).toEqual(Object.keys(fr as object))
        for (const [cle, v] of Object.entries(fr as object)) comparer(v, (ar as Record<string, unknown>)[cle], `${chemin}.${cle}`)
      }
    }
    comparer(UI.fr, UI.ar, 'v2')
  })

  it('chaque lieu des points de vente d’exemple a son nom arabe', () => {
    const lieux = [...zones, ...villesProches.map((v) => v.ville), ...stores.flatMap((s) => [s.name, s.city, s.district, s.address])]
    expect(lieux.filter((l) => l && !lieuxArabes[l])).toEqual([])
  })

  it('les nombres s’accordent en arabe', () => {
    expect(compter('fr', UI.fr.unites.produits, 1)).toMatch(/^1 produit$/)
    expect(new Set([1, 2, 3, 11].map((n) => compter('ar', UI.ar.unites.produits, n))).size).toBe(4)
  })

  it('le PDF écrit l’arabe de droite à gauche et garde les nombres et les marques à l’endroit', () => {
    const dessin = (t: string) => ligneArabe(t).map((s) => s.texte.normalize('NFKC')).join('')
    expect(dessin('سلام')).toBe('م' + 'لا' + 'س')
    expect(dessin('كيس 2,5 كغ')).toBe('غك 2,5 سيك')
    expect(dessin('بطاطس The Nile')).toBe('The Nile سطاطب')
    // « سلام » : seen initial, puis « لا » en un seul signe lié, puis meem isolé.
    expect(ligneArabe('سلام').map((s) => s.code)).toEqual([0x645, 0xfefc, 0xfeb3])
  })
})
