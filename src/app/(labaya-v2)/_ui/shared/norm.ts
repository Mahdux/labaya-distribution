/**
 * Recherche sans accents ni majuscules : « mures », « Mûres » et « MÛRES » se valent.
 * En arabe : sans voyelles brèves, et les lettres qu'on tape l'une pour l'autre se valent (أ إ آ ا, ة ه, ى ي).
 */
export const norm = (s: string) =>
  s
    // Avant NFD, qui sépare « أ » en deux signes.
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670]/g, '')
    .toLowerCase()
    .trim()

// Petits mots ignorés dans une recherche : « Le Kef » et « kef » se valent.
const VIDES = new Set(['a', 'au', 'aux', 'd', 'de', 'des', 'du', 'et', 'l', 'la', 'le', 'les', 'في', 'من', 'و'])

/** « الكاف » et « كاف » se valent, comme « والليمون » et « ليمون » (à partir de deux lettres restantes). */
const sansArticle = (mot: string) => mot.replace(/^و?ال(?=.{2})/, '')

/** Mots utiles d'une recherche. « 10x10 » se lit comme « 10 × 10 », « Hot & Crispy » comme « hot crispy ». */
export const mots = (s: string) => {
  const tous = norm(s)
    .replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1 ')
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean)
    .map(sansArticle)
  const utiles = tous.filter((m) => !VIDES.has(m))
  return utiles.length ? utiles : tous
}

/** Vrai quand chaque mot cherché se trouve quelque part dans le texte (déjà passé par `norm`). */
export const contient = (texte: string, recherche: readonly string[]) =>
  recherche.every((m) => texte.includes(m))
