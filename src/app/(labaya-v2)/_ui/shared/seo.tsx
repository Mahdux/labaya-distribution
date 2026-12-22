import type { Metadata, MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/media'
import { jsonLd } from '@/lib/seo'
import { ACCUEIL, productHref, recipeHref } from '@/v2/adresses'
import type { Catalogue, Fiche, Reglages } from '@/v2/catalogue'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import { pages } from '@/v2/pages'
import { FAMILLE, nomComplet, packLabel, remplacer } from '@/v2/produit'
import { sansMarques } from './Texte'

/**
 * Interrupteur de mise en ligne. `false` : aperçu, caché de Google et absent du sitemap.
 * À passer à `true` le jour du lancement, une fois les coordonnées et magasins fictifs remplacés.
 */
export const V2_PUBLIQUE = false

const abs = (path: string) => absoluteUrl(path)!

/** Pages qui ont un onglet « Google et partage » dans le back-office. */
type PageSeo = Exclude<keyof typeof pages, 'ficheProduit' | 'introuvable'>

export async function metaPage(cle: PageSeo): Promise<Metadata> {
  const [{ seo }, { fiches, recettes }] = await Promise.all([getPage(cle), getCatalogue()])
  const nombres = { produits: fiches.length, recettes: recettes.length }
  const { src, width, height } = seo.image
  return meta({
    href: ACCUEIL + pages[cle].chemin,
    title: remplacer(seo.titre, nombres),
    description: remplacer(seo.description, nombres),
    image: { url: src, width, height },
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

export function metaProduit(f: Fiche): Metadata {
  const pack = packLabel(f)
  return meta({
    href: productHref(f.slug),
    title: `${nomComplet(f)} ${f.brand} · LaBaya`,
    description:
      f.description ??
      (pack ? `${f.lead} Conditionnement : ${pack.toLowerCase()}.` : f.lead),
    image: { url: f.photo.src, width: f.photo.width, height: f.photo.height, alt: f.photo.alt },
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
 * L'entreprise et le site. Téléphone, adresse et réseaux sociaux viennent de « Réglages du site » ;
 * ils sont absents tant que l'équipe ne les a pas remplis, car ceux de la maquette sont fictifs.
 */
export async function organisation(): Promise<Noeud[]> {
  const [{ seo }, r] = await Promise.all([getPage('accueil'), getReglages()])
  return [
    {
      '@type': 'Organization',
      '@id': ORGANISATION,
      name: 'LaBaya Distribution',
      alternateName: 'LaBaya',
      url: abs(ACCUEIL),
      logo: abs('/labaya-v2/partage/logo-v1.png'),
      description: seo.description,
      foundingDate: '2015',
      areaServed: { '@type': 'Country', name: 'Tunisie' },
      ...coordonnees(r),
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
}
const coordonnees = (r: Reglages): Noeud => {
  const reseaux = [r.facebook, r.instagram, r.tiktok].filter(Boolean)
  return {
    ...(r.exemple
      ? {}
      : {
          telephone: r.phone,
          email: r.email,
          address: { '@type': 'PostalAddress', streetAddress: r.adresse, addressCountry: 'TN' },
        }),
    ...(reseaux.length ? { sameAs: reseaux } : {}),
  }
}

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

export const listeProduits = ({ fiches }: Catalogue) =>
  liste(
    'Produits surgelés LaBaya',
    fiches.map((f) => [`${nomComplet(f)} ${f.brand}`, productHref(f.slug)]),
  )
export const listeRecettes = ({ recettes }: Catalogue) =>
  liste(
    'Recettes LaBaya',
    recettes.map((r) => [r.title, recipeHref(r)]),
  )

/** Sans prix ni avis : le site n'en affiche pas, on n'en invente pas. */
export const produit = (f: Fiche): Noeud => {
  const pack = packLabel(f)
  return {
    '@type': 'Product',
    '@id': `${abs(productHref(f.slug))}#produit`,
    name: `${nomComplet(f)} ${f.brand}`,
    description: f.lead,
    category: FAMILLE[f.family],
    ...(f.brand ? { brand: { '@type': 'Brand', name: f.brand } } : {}),
    url: abs(productHref(f.slug)),
    image: [f.photo, ...(f.sachet ? [f.sachet] : [])].map((p) => abs(p.src)),
    ...(pack
      ? { additionalProperty: { '@type': 'PropertyValue', name: 'Conditionnement', value: pack } }
      : {}),
  }
}

/** Le même texte que sur la page, sans la mise en forme. */
export const faq = (questions: ReadonlyArray<{ question: string; reponse: string }>): Noeud => ({
  '@type': 'FAQPage',
  mainEntity: questions.map(({ question, reponse }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: sansMarques(reponse) },
  })),
})

/** Adresses V2 pour le sitemap : aucune tant que la V2 est un aperçu. */
export async function sitemapV2(): Promise<MetadataRoute.Sitemap> {
  if (!V2_PUBLIQUE) return []
  const { fiches, recettes } = await getCatalogue()
  return [
    ...Object.values(pages).flatMap((p) => ('seo' in p.sections ? [ACCUEIL + p.chemin] : [])),
    ...fiches.map((f) => productHref(f.slug)),
    ...recettes.map(recipeHref),
  ].map((href) => ({ url: abs(href) }))
}
