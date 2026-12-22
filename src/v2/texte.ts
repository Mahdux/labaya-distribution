/** Écritures simples des textes du back-office : **gras**, *italique* et [texte](/page). Affichées par _ui/shared/Texte.tsx. */
export const MARQUES = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g

/** Le même texte, sans les écritures : pour Google, les PDF et les libellés. */
export const sansMarques = (texte: string) =>
  texte
    .replace(MARQUES, (_, gras, italique, lien) => gras ?? italique ?? lien)
    .replace(/\s+/g, ' ')
    .trim()
