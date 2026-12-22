import type { Contenu } from './champs'
import type { Catalogue, Conseil, Fiche, IdeeRecette, Recette } from './catalogue'
import { estArabe, remplacer, type Langue } from './langue'
import type { pages } from './pages'
import { UI, type Ui } from './ui'

/* Petites règles de rédaction communes à la page d'un produit, à son PDF et à Google. */

/**
 * Conditionnement affiché : « Sachet 400 g », « En sachet », « 7 × 7 mm · 2,5 kg ».
 * Rien quand le format ne décrit que la coupe (« Coupe classique ») : le poids est inconnu.
 */
export const packLabel = (f: Fiche): string | null => {
  if (/^\d+(,\d+)?\s?(k?g|ك?غ)$/.test(f.format))
    return remplacer(UI[estArabe(f.format) ? 'ar' : 'fr'].commun.sachet, { format: f.format })
  return /\d\s?(k?g|ك?غ)$|sachet|كيس/i.test(f.format) ? f.format : null
}

/** Pronom complément accordé au produit : les / la / le, ou « ها » / « ه » en arabe. */
export const pron = (f: Pick<Fiche, 'the' | 'frozen'>) => {
  if (estArabe(f.the)) return f.frozen.endsWith('ة') ? 'ها' : 'ه'
  return f.the.startsWith('les ') ? 'les' : f.the.startsWith('la ') ? 'la' : 'le'
}

/** « des brocolis », « de la macédoine », « du maïs doux », « de l’ail haché ». L'arabe ne change pas. */
export const du = (the: string) => {
  if (estArabe(the)) return the
  return the.startsWith('les ') ? `des ${the.slice(4)}` : the.startsWith('le ') ? `du ${the.slice(3)}` : `de ${the}`
}

/** Valeurs de {produit}, {nom}, {marque}… dans les textes communs à toutes les fiches. */
export const valeursProduit = (f: Fiche) => ({
  produit: f.the,
  nom: f.name,
  marque: f.brand,
  surgele: f.frozen,
  pronom: pron(f),
  format: packLabel(f)?.toLowerCase() ?? '',
})

/** « Brocolis surgelés », « Grains de grenade surgelés » : accordé, contrairement au nom seul. */
export const nomComplet = (f: Fiche) => {
  if (estArabe(f.the)) return `${f.name} ${f.frozen}`.trim()
  const nom = f.the.replace(/^(les |la |le |l’)/, '')
  return `${nom[0].toUpperCase()}${nom.slice(1)} ${f.frozen}`.trim()
}

/** La recette du site qui utilise ce produit, de préférence comme ingrédient principal. */
export const recetteDuProduit = (f: Fiche, { recettes }: Catalogue): Recette | undefined =>
  recettes.find((r) => r.produits[0] === f.slug) ?? recettes.find((r) => r.produits.includes(f.slug))

/** Idée recette de la fiche : une recette du site, sinon celle du produit, sinon rien. */
export const ideeDuProduit = (f: Fiche, catalogue: Catalogue, langue: Langue): (IdeeRecette & Pick<Recette, 'image' | 'difficulte'>) | null => {
  const r = recetteDuProduit(f, catalogue)
  if (r) return r
  return f.idee ? { ...f.idee, image: f.photo, difficulte: UI[langue].difficultes.easy } : null
}

/** Conseils du produit, sinon ceux de sa famille. */
export const conseilsDuProduit = (f: Fiche, t: Contenu<typeof pages.ficheProduit>): Conseil[] => f.conseils ?? t.cuisson[f.family]

/** Les 4 produits suivants de la même famille, en boucle : chaque fiche reçoit autant de liens. */
export const produitsAssocies = (f: Fiche, { fiches }: Catalogue): Fiche[] => {
  const famille = fiches.filter((x) => x.family === f.family)
  const i = famille.findIndex((x) => x.slug === f.slug)
  return [...famille.slice(i + 1), ...famille.slice(0, i)].slice(0, 4)
}

/**
 * Objets des formulaires courts. La valeur envoyée au back-office est toujours en français, pour
 * l'équipe ; le visiteur lit le libellé de sa langue (`ui.sujets`).
 */
export const SUJETS: Ui['sujets'] = UI.fr.sujets

export type QuestionProduit = { question: string; reponse: string; bouton: string; sujet: string }
export const questionsProduit = (f: Fiche, t: Contenu<typeof pages.ficheProduit>): QuestionProduit[] => {
  const v = valeursProduit(f)
  return t.faq.liste
    .filter((x) => x.pour === 'tous' || (x.pour === 'fruits') === (f.family === 'fruits'))
    .filter((x) => v.format || !`${x.question}${x.reponse}`.includes('{format}'))
    .map((x) => ({
      question: remplacer(x.question, v),
      reponse: remplacer(x.reponse, v),
      bouton: x.bouton,
      sujet: SUJETS[x.sujet],
    }))
}
