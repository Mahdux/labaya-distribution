/*
 * Adresses du site V2. Fichier sans dépendance : il sert aussi à next.config.ts et au proxy.
 * Une page a la même adresse dans les deux langues, sous /ar en arabe.
 */
import type { Langue } from './langue'

/** Racine du site V2. À changer ici le jour du lancement. */
export const ACCUEIL = '/labaya-v2.preview'

/** Anciens identifiants courts → adresses des 20 produits d'origine. Ne plus les changer une fois en ligne. */
export const adresses: Record<string, string> = {
  brocolis: 'brocolis-surgeles',
  macedoine: 'macedoine-legumes-surgelee',
  'petits-pois': 'petits-pois-surgeles',
  artichauts: 'artichauts-surgeles',
  mais: 'mais-doux-surgele',
  carottes: 'carottes-surgelees',
  gombos: 'gombos-surgeles',
  haricots: 'haricots-verts-surgeles',
  ail: 'ail-hache-surgele',
  fraises: 'fraises-surgelees',
  mangues: 'mangues-surgelees',
  myrtilles: 'myrtilles-surgelees',
  framboises: 'framboises-surgelees',
  mures: 'mures-surgelees',
  grenades: 'grenades-surgelees',
  wedges: 'potato-wedges-surgeles',
  allumettes: 'frites-allumettes-surgelees',
  classiques: 'pommes-frites-surgelees',
  croustillantes: 'frites-croustillantes-surgelees',
  larges: 'frites-10x10-mm-surgelees',
}

/** Accueil du site dans une langue. */
export const racine = (langue: Langue) => (langue === 'fr' ? ACCUEIL : `${ACCUEIL}/${langue}`)

/** Page du site (« /produits#fruits ») → son adresse dans la langue. Les autres adresses ne changent pas. */
export const lienSite = (href: string, langue: Langue) =>
  href.startsWith('/') && !href.startsWith('//') && !href.startsWith(ACCUEIL)
    ? racine(langue) + href.replace(/^\/(?=$|[?#])/, '')
    : href

export const productHref = (slug: string, langue: Langue) => lienSite(`/produits/${slug}`, langue)
export const pdfHref = (slug: string, langue: Langue) => `${productHref(slug, langue)}/fiche-produit`
export const recipeHref = (r: { slug: string }, langue: Langue) => lienSite(`/recettes/${r.slug}`, langue)

/*
 * Dans le code, chaque page est rangée sous sa langue ([langue]) ; le français, lui, s'affiche sans
 * « /fr » : l'adresse courte est lue comme /fr/…, et /fr/… renvoie à l'adresse courte.
 */
export const reecrituresLangue = () => [
  { source: ACCUEIL, destination: `${ACCUEIL}/fr` },
  { source: `${ACCUEIL}/:chemin((?!(?:fr|ar)(?:/|$)).*)`, destination: `${ACCUEIL}/fr/:chemin` },
]
export const redirectionsLangue = () => [
  { source: `${ACCUEIL}/fr/:chemin*`, destination: `${ACCUEIL}/:chemin*`, permanent: true },
]

/** Anciennes adresses courtes (/produits/larges), page et PDF : les liens déjà envoyés marchent encore. */
export const redirectionsProduits = () =>
  Object.keys(adresses).map((id) => ({
    source: `${ACCUEIL}/produits/${id}/:suite*`,
    destination: `${productHref(adresses[id], 'fr')}/:suite*`,
    permanent: true,
  }))

/*
 * La V1 est débranchée du back-office : ses adresses mènent à la page V2 correspondante.
 * Pour la rebrancher : V1_DEBRANCHEE = false (son code et ses champs, masqués, sont conservés).
 */
export const V1_DEBRANCHEE = true

/** Adresse V2 d'une adresse V1, dans la même langue, ou null si la V1 doit répondre elle-même. */
export function adresseV2(pathname: string): string | null {
  const [, premier, page = '', suite = '', ...reste] = pathname.split('/')
  if (premier && premier !== 'fr' && premier !== 'ar') return null
  // Lien de désinscription présent dans les e-mails de la newsletter : il doit continuer à marcher.
  if (page === 'newsletter') return null
  return lienSite(reste.length ? '/' : cheminV2(page, suite), premier === 'ar' ? 'ar' : 'fr')
}

function cheminV2(page: string, suite: string): string {
  switch (page) {
    case 'produits':
      return suite ? `/produits/${adresses[suite] ?? suite}` : '/produits'
    case 'categories':
      return '/produits'
    case 'recettes':
      return suite ? `/recettes/${suite}` : '/recettes'
    case 'espace-pro':
      return suite === 'devis'
        ? '/contact?demande=devis#formulaire'
        : suite === 'partenariat'
          ? '/contact?demande=collaboration#formulaire'
          : '/professionnels'
    case 'a-propos':
      return '/societe'
    case 'contact':
      return '/contact'
    default:
      return '/'
  }
}
