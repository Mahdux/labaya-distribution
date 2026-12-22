/** Écritures arabes des marques et des enseignes, et noms tunisiens de quelques légumes. */
const EQUIVALENTS: Record<string, string> = {
  'The Nile': 'ذا نايل النيل',
  Crown: 'كراون',
  'Hot & Crispy': 'هوت كريسبي',
  Carrefour: 'كارفور',
  Géant: 'جيان',
  MG: 'إم جي',
  'Cash & Carry': 'كاش كاري',
  'Petits pois': 'جلبانة',
  Carottes: 'سفنارية',
  Artichauts: 'قنارية',
}

/** Mots arabes qu'on peut taper pour trouver ce texte français : « Carrefour La Marsa » → « كارفور ». */
export const motsArabes = (texte: string) => {
  const mots = ` ${texte.toLowerCase()} `
  return Object.entries(EQUIVALENTS)
    .filter(([nom]) => mots.includes(` ${nom.toLowerCase()} `))
    .map(([, arabe]) => arabe)
    .join(' ')
}
