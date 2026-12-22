import { Children, isValidElement, type ReactNode } from 'react'
import type { Metadata, MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/media'
import { jsonLd } from '@/lib/seo'
import { familyLabel, fiches, packLabel, productHref, type Fiche } from '../produit/fiches'
import { recipeHref, recipes } from '../recettes/recipes'

/**
 * Interrupteur de mise en ligne. `false` : aperçu, caché de Google et absent du sitemap.
 * À passer à `true` le jour du lancement, une fois les coordonnées et magasins fictifs remplacés.
 */
export const V2_PUBLIQUE = false

export const ACCUEIL = '/labaya-v2.preview'
const abs = (path: string) => absoluteUrl(path)!
const PARTAGE = { width: 1200, height: 630 }

type Page = { path: string; title: string; description: string; image: string }

/** Titres et descriptions affichés par Google et lors d'un partage. */
export const pages = {
  accueil: {
    path: '',
    title: 'LaBaya · Distributeur de surgelés en Tunisie',
    description:
      'Des légumes, des fruits et des frites surgelés pour les professionnels et les familles en Tunisie. Marques The Nile, Hot & Crispy et Crown.',
    image: 'accueil',
  },
  societe: {
    path: '/societe',
    title: 'La société · LaBaya, surgelés en Tunisie depuis 2015',
    description:
      'Depuis 2015, LaBaya distribue des frites, des fruits et des légumes surgelés en Tunisie, aux particuliers comme aux professionnels.',
    image: 'societe',
  },
  produits: {
    path: '/produits',
    title: 'Légumes, fruits et frites surgelés · Produits LaBaya',
    description: `${fiches.length} produits surgelés pour les professionnels et les familles : légumes et fruits The Nile, frites Hot & Crispy et Crown.`,
    image: 'produits',
  },
  professionnels: {
    path: '/professionnels',
    title: 'Surgelés pour professionnels en Tunisie · LaBaya',
    description:
      'Au buffet, à la carte ou en rayon : des frites, des fruits et des légumes surgelés adaptés à votre métier. Demandez votre devis.',
    image: 'professionnels',
  },
  particuliers: {
    path: '/particuliers',
    title: 'Fruits et légumes surgelés pour la maison · LaBaya',
    description:
      'Une poêlée, une tarte en famille… Découvrez nos fruits et légumes surgelés, des idées de recettes et où trouver nos produits.',
    image: 'particuliers',
  },
  recettes: {
    path: '/recettes',
    title: 'Recettes avec des légumes et fruits surgelés · LaBaya',
    description: `${recipes.length} recettes simples avec des légumes, des fruits et des frites surgelés : ingrédients, étapes et temps de préparation.`,
    image: 'recettes',
  },
  contact: {
    path: '/contact',
    title: 'Contact et demande de devis · LaBaya Distribution',
    description:
      'Une question sur nos gammes, un devis ou un point de vente à trouver : contactez l’équipe LaBaya Distribution.',
    image: 'contact',
  },
} satisfies Record<string, Page>

export function metaPage(key: keyof typeof pages): Metadata {
  const { path, title, description, image } = pages[key]
  return meta({
    href: ACCUEIL + path,
    title,
    description,
    image: { url: `/labaya-v2/partage/${image}-v1.jpg`, ...PARTAGE },
  })
}

export function meta({
  href,
  title,
  description,
  image,
  type = 'website',
}: {
  href: string
  title: string
  description: string
  image: { url: string; width?: number; height?: number; alt?: string }
  type?: 'website' | 'article'
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: abs(href) },
    openGraph: {
      type,
      siteName: 'LaBaya Distribution',
      locale: 'fr_TN',
      title,
      description,
      url: abs(href),
      images: [{ ...image, url: abs(image.url) }],
    },
    twitter: { card: 'summary_large_image' },
  }
}

/** « Brocolis surgelés », « Grains de grenade surgelés » : accordé, contrairement au nom seul. */
export const nomComplet = (f: Fiche) => {
  const nom = f.the.replace(/^(les |la |le |l’)/, '')
  return `${nom[0].toUpperCase()}${nom.slice(1)} ${f.frozen}`
}

export function metaProduit(f: Fiche): Metadata {
  const pack = packLabel(f)
  return meta({
    href: productHref(f.id),
    title: `${nomComplet(f)} ${f.brand} · LaBaya`,
    description:
      f.description ??
      (pack ? `${f.lead} Conditionnement : ${pack.toLowerCase()}.` : f.lead),
    image: { url: f.photo, width: f.photoWidth, height: f.photoHeight, alt: f.alt },
  })
}

/* ---------- Données structurées (JSON-LD) ---------- */

type Noeud = Record<string, unknown>

export const JsonLd = ({ graph }: { graph: Noeud[] }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@graph': graph })}
  />
)

const ORGANISATION = `${abs(ACCUEIL)}#organisation`

/**
 * L'entreprise et le site. Téléphone, adresse, horaires et réseaux sociaux sont absents exprès :
 * ceux de la maquette sont fictifs. À ajouter ici avec les vraies données.
 */
export const organisation = (): Noeud[] => [
  {
    '@type': 'Organization',
    '@id': ORGANISATION,
    name: 'LaBaya Distribution',
    alternateName: 'LaBaya',
    url: abs(ACCUEIL),
    logo: abs('/labaya-v2/partage/logo-v1.png'),
    description: pages.accueil.description,
    foundingDate: '2015',
    areaServed: { '@type': 'Country', name: 'Tunisie' },
  },
  {
    '@type': 'WebSite',
    '@id': `${abs(ACCUEIL)}#site`,
    name: 'LaBaya Distribution',
    url: abs(ACCUEIL),
    inLanguage: 'fr',
    publisher: { '@id': ORGANISATION },
  },
]

export const filAriane = (etapes: Array<[string, string]>): Noeud => ({
  '@type': 'BreadcrumbList',
  itemListElement: etapes.map(([name, href], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: abs(href),
  })),
})

export const liste = (name: string, items: Array<[string, string]>): Noeud => ({
  '@type': 'ItemList',
  name,
  numberOfItems: items.length,
  itemListElement: items.map(([nom, href], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: nom,
    url: abs(href),
  })),
})

export const listeProduits = () =>
  liste(
    'Produits surgelés LaBaya',
    fiches.map((f) => [`${nomComplet(f)} ${f.brand}`, productHref(f.id)]),
  )
export const listeRecettes = () =>
  liste(
    'Recettes LaBaya',
    recipes.map((r) => [r.title, recipeHref(r)]),
  )

/** Sans prix ni avis : le site n'en affiche pas, on n'en invente pas. */
export const produit = (f: Fiche): Noeud => {
  const pack = packLabel(f)
  return {
    '@type': 'Product',
    '@id': `${abs(productHref(f.id))}#produit`,
    name: `${nomComplet(f)} ${f.brand}`,
    description: f.lead,
    category: familyLabel[f.family],
    brand: { '@type': 'Brand', name: f.brand },
    url: abs(productHref(f.id)),
    image: [f.photo, ...(f.sachet ? [f.sachet] : [])].map(abs),
    ...(pack
      ? { additionalProperty: { '@type': 'PropertyValue', name: 'Conditionnement', value: pack } }
      : {}),
  }
}

/** Texte seul d'une réponse écrite en JSX : la page et les données disent la même chose. */
const texte = (node: ReactNode): string =>
  Children.toArray(node)
    .map((n) => (isValidElement<{ children?: ReactNode }>(n) ? texte(n.props.children) : String(n)))
    .join('')

export type QuestionReponse = { q: string; a: ReactNode }
export const faq = (questions: readonly QuestionReponse[]): Noeud => ({
  '@type': 'FAQPage',
  mainEntity: questions.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: texte(a).replace(/\s+/g, ' ').trim() },
  })),
})

/** Adresses V2 pour le sitemap : aucune tant que la V2 est un aperçu. */
export const sitemapV2 = (): MetadataRoute.Sitemap =>
  V2_PUBLIQUE
    ? [
        ...Object.values(pages).map((p) => ACCUEIL + p.path),
        ...fiches.map((f) => productHref(f.id)),
        ...recipes.map(recipeHref),
      ].map((href) => ({ url: abs(href) }))
    : []
