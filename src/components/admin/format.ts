/** Chiffres à la française : 1284 → « 1 284 ». */
export const nf = (n: number) => n.toLocaleString('fr-FR')

/** Singulier ou pluriel selon le nombre : plural(1, 'devis gagné', 'devis gagnés'). */
export const plural = (n: number, one: string, many: string) => `${nf(n)} ${n > 1 ? many : one}`

/** Initiales : première vraie lettre des deux premiers mots (ignore emoji et ponctuation). */
export function initials(name: string) {
  const letters = name
    .split(/[\s@.]+/)
    .map((w) => w.match(/\p{L}/u)?.[0])
    .filter(Boolean) as string[]
  return letters.slice(0, 2).join('').toLocaleUpperCase('fr') || '?'
}
