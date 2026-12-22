/*
 * Adresse de chaque fiche produit : /produits/<adresse>. Ne plus la changer une fois en ligne.
 * Fichier sans import : il sert aussi à next.config.ts (redirections) et au script du hero.
 */
const BASE = '/labaya-v2.preview/produits'

const adresses: Record<string, string> = {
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

/** Une fiche sans adresse arrête la construction du site : pas de lien cassé en ligne. */
export const adresseProduit = (id: string): string => {
  const adresse = adresses[id]
  if (!adresse) throw new Error(`Adresse manquante dans adresses.ts pour le produit « ${id} »`)
  return adresse
}
export const productHref = (id: string) => `${BASE}/${adresseProduit(id)}`
export const pdfHref = (id: string) => `${productHref(id)}/fiche-produit`

/** Anciennes adresses courtes (/produits/larges), page et PDF : les liens déjà envoyés marchent encore. */
export const redirectionsProduits = () =>
  Object.keys(adresses).map((id) => ({
    source: `${BASE}/${id}/:suite*`,
    destination: `${productHref(id)}/:suite*`,
    permanent: true,
  }))
