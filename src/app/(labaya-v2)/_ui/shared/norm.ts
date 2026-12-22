// Recherche sans accents ni majuscules : « mures », « Mûres » et « MÛRES » se valent.
export const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

// Petits mots ignorés dans une recherche : « Le Kef » et « kef » se valent.
const VIDES = new Set(['a', 'au', 'aux', 'd', 'de', 'des', 'du', 'et', 'l', 'la', 'le', 'les'])

/** Mots utiles d'une recherche. « 10x10 » se lit comme « 10 × 10 », « Hot & Crispy » comme « hot crispy ». */
export const mots = (s: string) => {
  const tous = norm(s)
    .replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1 ')
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean)
  const utiles = tous.filter((m) => !VIDES.has(m))
  return utiles.length ? utiles : tous
}

/** Vrai quand chaque mot cherché se trouve quelque part dans le texte (déjà passé par `norm`). */
export const contient = (texte: string, recherche: readonly string[]) =>
  recherche.every((m) => texte.includes(m))
