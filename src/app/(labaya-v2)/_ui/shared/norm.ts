// Recherche sans accents ni majuscules : « mures », « Mûres » et « MÛRES » se valent.
export const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
