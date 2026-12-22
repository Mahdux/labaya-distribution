/*
 * Texte arabe dans un PDF. Le format PDF ne sait ni relier les lettres ni écrire de droite à gauche :
 * on choisit ici la forme de chaque lettre (isolée, début, milieu, fin) et l'ordre à l'écran.
 */

/** Lettre → [première forme de présentation Unicode, nombre de formes : 1, 2 (isolée, finale) ou 4]. */
const FORMES: Record<string, [debut: number, nombre: 1 | 2 | 4]> = {
  ء: [0xfe80, 1], آ: [0xfe81, 2], أ: [0xfe83, 2], ؤ: [0xfe85, 2], إ: [0xfe87, 2], ئ: [0xfe89, 4],
  ا: [0xfe8d, 2], ب: [0xfe8f, 4], ة: [0xfe93, 2], ت: [0xfe95, 4], ث: [0xfe99, 4], ج: [0xfe9d, 4],
  ح: [0xfea1, 4], خ: [0xfea5, 4], د: [0xfea9, 2], ذ: [0xfeab, 2], ر: [0xfead, 2], ز: [0xfeaf, 2],
  س: [0xfeb1, 4], ش: [0xfeb5, 4], ص: [0xfeb9, 4], ض: [0xfebd, 4], ط: [0xfec1, 4], ظ: [0xfec5, 4],
  ع: [0xfec9, 4], غ: [0xfecd, 4], ف: [0xfed1, 4], ق: [0xfed5, 4], ك: [0xfed9, 4], ل: [0xfedd, 4],
  م: [0xfee1, 4], ن: [0xfee5, 4], ه: [0xfee9, 4], و: [0xfeed, 2], ى: [0xfeef, 2], ي: [0xfef1, 4],
}
/** « لا » et ses variantes s'écrivent en un seul signe. */
const LAM_ALEF: Record<string, number> = { آ: 0xfef5, أ: 0xfef7, إ: 0xfef9, ا: 0xfefb }
const SIGNES = /[\u064b-\u065f\u0670]/

/**
 * Un signe à dessiner : son code dans la police, et le texte d'origine (pour copier-coller et chercher).
 * « لا » garde un seul caractère (ﻻ) : en deux lettres, certains lecteurs les rendraient à l'envers.
 */
export type Signe = { code: number; texte: string }

const relieSuite = (c: string | undefined) => c === 'ـ' || (c !== undefined && FORMES[c]?.[1] === 4)
const relieAvant = (c: string | undefined) => c === 'ـ' || (c !== undefined && (FORMES[c]?.[1] ?? 0) > 1)

function former(lettres: string[]): Signe[] {
  const sans = lettres.filter((c) => !SIGNES.test(c))
  const out: Signe[] = []
  for (let i = 0; i < sans.length; i++) {
    const c = sans[i]
    const avant = relieSuite(sans[i - 1])
    const alef = c === 'ل' ? LAM_ALEF[sans[i + 1]] : undefined
    if (alef) {
      out.push({ code: alef + (avant ? 1 : 0), texte: String.fromCodePoint(alef) })
      i++
      continue
    }
    const f = FORMES[c]
    if (!f) {
      out.push({ code: c.codePointAt(0)!, texte: c })
      continue
    }
    const [debut, nombre] = f
    const lieAvant = avant && nombre > 1
    const lieApres = nombre === 4 && relieAvant(sans[i + 1])
    // Ordre Unicode : isolée, finale, initiale, médiane. La police range la forme isolée sous la lettre elle-même.
    const rang = (lieAvant ? 1 : 0) + (lieApres ? 2 : 0)
    out.push({ code: rang ? debut + rang : c.codePointAt(0)!, texte: c })
  }
  return out
}

type Genre = 'R' | 'L' | 'N'
const genre = (c: string): Genre | 'chiffre' =>
  /\p{Script=Arabic}/u.test(c) && !/[،؛؟]/.test(c) ? 'R' : /\p{L}/u.test(c) ? 'L' : /\d/.test(c) ? 'chiffre' : 'N'
const MIROIR: Record<string, string> = { '(': ')', ')': '(', '[': ']', ']': '[', '«': '»', '»': '«' }

/** Signes d'une ligne dans l'ordre où ils se dessinent, de gauche à droite (règles Unicode, simplifiées). */
export function ligneArabe(ligne: string): Signe[] {
  const s = ligne.replace(/[\u2066-\u2069\u200e\u200f]/g, '').replace(/[\u00a0\u202f]/g, ' ').replace(/\u2011/g, '-')
  // Un nombre est un bloc (« 2,5 », « 10/22 »), puis tout le reste est lu lettre par lettre.
  const blocs = s.match(/\d+(?:[.,:/]\d+)*%?|[^\d]/gu) ?? []
  if (!blocs.some((b) => genre(b) === 'R')) return [...s].map((c) => ({ code: c.codePointAt(0)!, texte: c }))
  const genres = blocs.map((b) => genre(b[0]))
  // Un nombre suit le dernier mot écrit : « The Nile 2 » reste entier.
  let dernier: Genre = 'R'
  const forts: Array<Genre | 'nombre'> = genres.map((g) => {
    if (g === 'chiffre') return dernier === 'L' ? 'L' : 'nombre'
    if (g !== 'N') dernier = g
    return g
  })
  // Espaces et ponctuation : du sens latin seulement entre deux mots latins.
  const sens = forts.map((g, i) => {
    if (g !== 'N') return g
    const gauche = forts.slice(0, i).filter((x) => x !== 'N').at(-1)
    const droite = forts.slice(i).find((x) => x !== 'N')
    return gauche === 'L' && droite === 'L' ? 'L' : 'R'
  })
  const suites: Array<{ sens: (typeof sens)[number]; blocs: string[] }> = []
  blocs.forEach((b, i) => {
    const derniere = suites.at(-1)
    if (derniere && derniere.sens === sens[i]) derniere.blocs.push(b)
    else suites.push({ sens: sens[i], blocs: [b] })
  })
  return suites.reverse().flatMap((x) =>
    x.sens === 'R'
      ? former(x.blocs.map((c) => MIROIR[c] ?? c)).reverse()
      : [...x.blocs.join('')].map((c) => ({ code: c.codePointAt(0)!, texte: c })),
  )
}

/** Ce que le PDF demande à une police TrueType : numéro et largeur (1/1000) de chaque signe. */
export type Police = { fichier: Buffer; glyphe: (code: number) => number; largeur: (glyphe: number) => number; nombre: number }

export function lirePolice(fichier: Buffer): Police {
  const table = (nom: string) => {
    for (let i = 0; i < fichier.readUInt16BE(4); i++) {
      const e = 12 + i * 16
      if (fichier.toString('latin1', e, e + 4) === nom) return fichier.readUInt32BE(e + 8)
    }
    throw new Error(`Police sans table « ${nom} »`)
  }
  const cmap = table('cmap')
  // Première sous-table : au format 4 dans les polices du site (générées avec fonttools).
  const f4 = cmap + fichier.readUInt32BE(cmap + 8)
  const n = fichier.readUInt16BE(f4 + 6) / 2
  const [fins, debuts, ecarts, decalages] = [f4 + 14, f4 + 16 + n * 2, f4 + 16 + n * 4, f4 + 16 + n * 6]
  const glyphe = (code: number) => {
    for (let i = 0; i < n; i++) {
      if (code > fichier.readUInt16BE(fins + i * 2)) continue
      const debut = fichier.readUInt16BE(debuts + i * 2)
      if (code < debut) return 0
      const ecart = fichier.readUInt16BE(ecarts + i * 2)
      const decalage = fichier.readUInt16BE(decalages + i * 2)
      if (!decalage) return (code + ecart) & 0xffff
      const g = fichier.readUInt16BE(decalages + i * 2 + decalage + (code - debut) * 2)
      return g ? (g + ecart) & 0xffff : 0
    }
    return 0
  }
  const unites = fichier.readUInt16BE(table('head') + 18)
  const nombreLargeurs = fichier.readUInt16BE(table('hhea') + 34)
  const hmtx = table('hmtx')
  const largeur = (g: number) =>
    Math.round((fichier.readUInt16BE(hmtx + Math.min(g, nombreLargeurs - 1) * 4) * 1000) / unites)
  return { fichier, glyphe, largeur, nombre: fichier.readUInt16BE(table('maxp') + 4) }
}
