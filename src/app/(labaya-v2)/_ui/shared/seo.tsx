import type { Metadata, MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/media'
import { jsonLd } from '@/lib/seo'
import { ACCUEIL, lienSite, productHref, racine, recipeHref } from '@/v2/adresses'
import type { Catalogue, Fiche, Reglages } from '@/v2/catalogue'
import { autreLangue, LANGUES, remplacer } from '@/v2/langue'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import { pages } from '@/v2/pages'
import { nomComplet, packLabel } from '@/v2/produit'
import { sansMarques } from '@/v2/texte'
import { UI } from '@/v2/ui'
import { contexte } from './langue'

/**
 * Interrupteur de mise en ligne. `false` : aperçu, caché de Google et absent du sitemap.
 * À passer à `true` le jour du lancement, une fois les coordonnées et magasins fictifs remplacés.
 */
export const V2_PUBLIQUE = false

const abs = (path: string) => absoluteUrl(path)!

/** Pages qui ont un onglet « Google et partage » dans le back-office. */
type PageSeo = Exclude<keyof typeof pages, 'ficheProduit' | 'introuvable'>

export async function metaPage(cle: PageSeo): Promise<Metadata> {
  const { langue } = await contexte()
  const [{ seo }, { fiches, recettes }] = await Promise.all([getPage(cle, langue), getCatalogue(langue)])
  const nombres = { produits: fiches.length, recettes: recettes.length }
  const { src, width, height } = seo.image
  return meta({
    chemin: pages[cle].chemin || '/',
    title: remplacer(seo.titre, nombres),
    description: remplacer(seo.description, nombres),
    image: { url: src, width, height },
  })
}

export async function meta({
  chemin,
  title,
  description,
  image,
  type = 'website',
}: {
  /** Page du site, sans la langue : « /produits ». */
  chemin: string
  title: string
  description: string
  image: { url: string; width?: number; height?: number; alt?: string }
  type?: 'website' | 'article'
}): Promise<Metadata> {
  const { langue, ui, lien } = await contexte()
  const url = abs(lien(chemin))
  return {
    title,
    description,
    alternates: { canonical: url, languages: alternatives(chemin) },
    openGraph: {
      type,
      siteName: 'LaBaya Distribution',
      locale: ui.seo.ogLocale,
      alternateLocale: UI[autreLangue(langue)].seo.ogLocale,
      title,
      description,
      url,
      images: [{ ...image, url: abs(image.url) }],
    },
    twitter: { card: 'summary_large_image' },
  }
}

export async function metaProduit(f: Fiche): Promise<Metadata> {
  const { ui } = await contexte()
  const pack = packLabel(f)
  return meta({
    chemin: `/produits/${f.slug}`,
    title: remplacer(ui.seo.produit, { nom: `${nomComplet(f)} ${f.brand}` }),
    description:
      f.description ??
      (pack ? remplacer(ui.seo.conditionnement, { accroche: f.lead, format: pack.toLowerCase() }) : f.lead),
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
 * L'entreprise et le site, une seule entité pour les deux langues. Téléphone, adresse et réseaux sociaux viennent de « Réglages du site » ;
 * ils sont absents tant que l'équipe ne les a pas remplis, car ceux de la maquette sont fictifs.
 */
export async function organisation(): Promise<Noeud[]> {
  const { langue, ui } = await contexte()
  const [{ seo }, r] = await Promise.all([getPage('accueil', langue), getReglages(langue)])
  return [
    {
      '@type': 'Organization',
      '@id': ORGANISATION,
      name: 'LaBaya Distribution',
      alternateName: ['LaBaya', UI.ar.reglages.nom],
      url: abs(ACCUEIL),
      logo: abs('/labaya-v2/partage/logo-v1.png'),
      description: seo.description,
      foundingDate: '2015',
      areaServed: { '@type': 'Country', name: ui.seo.pays },
      ...coordonnees(r),
    },
    {
      '@type': 'WebSite',
      '@id': `${abs(racine(langue))}#site`,
      name: 'LaBaya Distribution',
      url: abs(racine(langue)),
      inLanguage: langue,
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

export const listeProduits = async ({ fiches }: Catalogue) => {
  const { langue, ui } = await contexte()
  return liste(
    ui.seo.produits,
    fiches.map((f) => [`${nomComplet(f)} ${f.brand}`, productHref(f.slug, langue)]),
  )
}
export const listeRecettes = async ({ recettes }: Catalogue) => {
  const { langue, ui } = await contexte()
  return liste(
    ui.seo.recettes,
    recettes.map((r) => [r.title, recipeHref(r, langue)]),
  )
}

/** Sans prix ni avis : le site n'en affiche pas, on n'en invente pas. */
export const produit = async (f: Fiche): Promise<Noeud> => {
  const { langue, ui } = await contexte()
  const url = abs(productHref(f.slug, langue))
  const pack = packLabel(f)
  return {
    '@type': 'Product',
    '@id': `${url}#produit`,
    name: `${nomComplet(f)} ${f.brand}`,
    description: f.lead,
    category: ui.famillesSurgelees[f.family],
    ...(f.brand ? { brand: { '@type': 'Brand', name: f.brand } } : {}),
    url,
    image: [f.photo, ...(f.sachet ? [f.sachet] : [])].map((p) => abs(p.src)),
    ...(pack
      ? { additionalProperty: { '@type': 'PropertyValue', name: ui.produit.conditionnement, value: pack } }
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

/** La même page dans chaque langue. Une langue inconnue de Google reçoit le français. */
const alternatives = (chemin: string) => ({
  ...Object.fromEntries(LANGUES.map((l) => [l, abs(lienSite(chemin, l))])),
  'x-default': abs(lienSite(chemin, 'fr')),
})

/** Adresses V2 pour le sitemap : aucune tant que la V2 est un aperçu. */
export async function sitemapV2(): Promise<MetadataRoute.Sitemap> {
  if (!V2_PUBLIQUE) return []
  const { fiches, recettes } = await getCatalogue('fr')
  const chemins = [
    ...Object.values(pages).flatMap((p) => ('seo' in p.sections && p.chemin !== null ? [p.chemin || '/'] : [])),
    ...fiches.map((f) => `/produits/${f.slug}`),
    ...recettes.map((r) => `/recettes/${r.slug}`),
  ]
  return chemins.flatMap((chemin) =>
    LANGUES.map((l) => ({ url: abs(lienSite(chemin, l)), alternates: { languages: alternatives(chemin) } })),
  )
}
