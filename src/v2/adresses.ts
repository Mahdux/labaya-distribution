/*
 * Adresses du site V2. Fichier sans import : il sert aussi à next.config.ts, au proxy et au hero.
 */

/** Racine du site V2. À changer ici le jour du lancement. */
export const ACCUEIL = '/labaya-v2.preview'
const PRODUITS = `${ACCUEIL}/produits`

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

export const productHref = (slug: string) => `${PRODUITS}/${slug}`
export const pdfHref = (slug: string) => `${productHref(slug)}/fiche-produit`
export const recipeHref = (r: { slug: string }) => `${ACCUEIL}/recettes/${r.slug}`

/** Lien saisi dans le back-office (« /produits#fruits ») → adresse du site. Les autres adresses ne changent pas. */
export const lienSite = (href: string) =>
  href.startsWith('/') && !href.startsWith('//') && !href.startsWith(ACCUEIL) ? ACCUEIL + (href === '/' ? '' : href) : href

/** Anciennes adresses courtes (/produits/larges), page et PDF : les liens déjà envoyés marchent encore. */
export const redirectionsProduits = () =>
  Object.keys(adresses).map((id) => ({
    source: `${PRODUITS}/${id}/:suite*`,
    destination: `${productHref(adresses[id])}/:suite*`,
    permanent: true,
  }))

/*
 * La V1 est débranchée du back-office : ses adresses mènent à la page V2 correspondante.
 * Pour la rebrancher : V1_DEBRANCHEE = false (son code et ses champs, masqués, sont conservés).
 */
export const V1_DEBRANCHEE = true

/** Adresse V2 d'une adresse V1, ou null si la V1 doit répondre elle-même. */
export function adresseV2(pathname: string): string | null {
  const [, langue, page = '', suite = '', ...reste] = pathname.split('/')
  if (langue && langue !== 'fr' && langue !== 'ar') return null
  // Lien de désinscription présent dans les e-mails de la newsletter : il doit continuer à marcher.
  if (page === 'newsletter') return null
  if (reste.length) return ACCUEIL
  switch (page) {
    case 'produits':
      return suite ? productHref(adresses[suite] ?? suite) : PRODUITS
    case 'categories':
      return PRODUITS
    case 'recettes':
      return suite ? recipeHref({ slug: suite }) : `${ACCUEIL}/recettes`
    case 'espace-pro':
      return suite === 'devis'
        ? `${ACCUEIL}/contact?demande=devis#formulaire`
        : suite === 'partenariat'
          ? `${ACCUEIL}/contact?demande=collaboration#formulaire`
          : `${ACCUEIL}/professionnels`
    case 'a-propos':
      return `${ACCUEIL}/societe`
    case 'contact':
      return `${ACCUEIL}/contact`
    default:
      return ACCUEIL
  }
}
