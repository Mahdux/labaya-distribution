import type { Catalogue, Famille, Fiche, IdeeRecette, Recette } from '../catalogue'
import type { Photo } from '../champs'
import { adresses } from '../adresses'
import { pron } from '../produit'
import { enMinutes, enPersonnes, UI } from '../ui'
import { conservationArabe, nutritionArabe, produitsArabe, recettesArabe } from './arabe'
import { extras, type Nutrition } from './fiches'
import { frites, fruits, legumes, type ProductSample } from './produits'
import { recipes, type RecipeSample } from './recettes'

const fmt = (v: number) => String(v).replace('.', ',')
const tableau = (v: Nutrition): Fiche['nutrition'] => [
  { label: 'Énergie', value: `${v.kj} kJ / ${v.kcal} kcal`, detail: false },
  { label: 'Matières grasses', value: `${fmt(v.fat)} g`, detail: false },
  { label: 'dont acides gras saturés', value: `${fmt(v.sat)} g`, detail: true },
  { label: 'Glucides', value: `${fmt(v.carbs)} g`, detail: false },
  { label: 'dont sucres', value: `${fmt(v.sugars)} g`, detail: true },
  { label: 'Fibres alimentaires', value: `${fmt(v.fiber)} g`, detail: false },
  { label: 'Protéines', value: `${fmt(v.protein)} g`, detail: false },
  { label: 'Sel', value: `${fmt(v.salt)} g`, detail: false },
]

// L'ail haché parfume un plat, il ne se cuit pas à l'eau comme un légume.
const conseilsAil: Fiche['conseils'] = [
  { icone: 'pan', titre: 'À la poêle', texte: 'Faites revenir l’ail haché sans le décongeler dans un filet d’huile d’olive, à feu doux, pendant 1 minute.' },
  { icone: 'pot', titre: 'En sauce', texte: 'Ajoutez l’ail haché sans le décongeler dans vos sauces et vos plats mijotés.' },
  { icone: 'cold', titre: 'En marinade', texte: 'Mélangez l’ail haché avec de l’huile d’olive, du citron et des épices, puis laissez mariner au réfrigérateur.' },
]

/** Idée recette des produits qu’aucune recette du site n’utilise. */
function ideeOrigine(f: Pick<Fiche, 'name' | 'family' | 'the' | 'frozen'>, id: string): IdeeRecette {
  const name = f.name.toLowerCase()
  if (f.family === 'fruits')
    return {
      title: `Smoothie aux ${name} et à la banane`,
      time: '5 min',
      portions: '2 personnes',
      ingredients: [`200 g de ${name} The Nile`, '1 banane', '1 yaourt nature', '15 cl de lait ou de jus d’orange'],
      steps: ['Coupez la banane en rondelles.', `Mixez-la avec ${f.the} encore ${f.frozen}, le yaourt et le lait.`, 'Servez aussitôt, bien frais.'],
    }
  if (f.family === 'frites')
    return {
      title: 'Frites dorées à la persillade',
      time: '25 min',
      portions: '4 personnes',
      ingredients: [`750 g de ${name}`, '2 gousses d’ail', '1 bouquet de persil', 'Sel'],
      steps: ['Faites cuire les frites selon les indications du sachet.', 'Hachez l’ail et le persil.', 'Mélangez les frites chaudes avec la persillade et salez.'],
    }
  if (id === 'ail')
    return {
      title: 'Sauce tomate à l’ail',
      time: '25 min',
      portions: '4 personnes',
      ingredients: ['1 c. à café d’ail haché The Nile', '800 g de tomates concassées', '2 c. à soupe d’huile d’olive', 'Sel, poivre, basilic'],
      steps: ['Faites revenir l’ail haché sans le décongeler dans l’huile d’olive, 1 minute.', 'Ajoutez les tomates et laissez mijoter 20 minutes.', 'Salez, poivrez et ajoutez le basilic.'],
    }
  const de = /^[aeiouyéè]/i.test(name) ? 'd’' : 'de '
  return {
    title: `Poêlée ${de}${name} à l’ail`,
    time: '15 min',
    portions: '4 personnes',
    ingredients: [`600 g ${de}${name} The Nile`, '2 gousses d’ail', '2 c. à soupe d’huile d’olive', 'Sel et poivre'],
    steps: ['Faites chauffer l’huile dans une grande poêle.', `Ajoutez ${f.the} sans ${pron(f)} décongeler et l’ail émincé.`, 'Laissez cuire à feu moyen en remuant. Salez et poivrez.'],
  }
}

function fiche(p: ProductSample, family: Famille): Fiche {
  const e = extras[p.id]
  const photo: Photo = {
    src: e.photo,
    srcSet: p.srcSet.includes(`${e.photo} `) ? p.srcSet : `${p.srcSet}, ${e.photo} ${e.photoWidth}w`,
    width: e.photoWidth,
    height: e.photoHeight,
    alt: p.alt,
    mini: { src: p.src, width: p.width, height: p.height },
  }
  const base = { name: p.name, family, the: e.the, frozen: e.frozen }
  return {
    ...base,
    slug: adresses[p.id],
    brand: p.brand,
    format: p.format,
    lead: e.lead,
    description: e.description,
    ingredient: e.ingredient,
    prep: e.prep,
    origine: 'Voir le sachet',
    conservation: '−18 °C',
    nutrition: tableau(e.nutrition),
    photo,
    sachet: e.sachet ? { src: e.sachet, width: 800, height: 800, alt: `Le sachet ${p.name} ${p.brand}` } : undefined,
    galerie: [],
    conseils: p.id === 'ail' ? conseilsAil : undefined,
    idee: e.recipe ? undefined : ideeOrigine(base, p.id),
  }
}

const recette = (r: RecipeSample): Recette => {
  const autres = Object.keys(extras).filter((id) => extras[id].recipe === r.id && id !== r.produit)
  return {
    slug: r.slug,
    title: r.title,
    accent: r.accent,
    image: { src: r.image, width: 950, height: 713, alt: r.title },
    minutes: parseInt(r.time, 10),
    time: r.time,
    portions: enPersonnes(parseInt(r.portions, 10), 'fr'),
    difficulte: 'Facile',
    ingredients: [...r.ingredients],
    steps: [...r.steps],
    category: r.category,
    produits: [r.produit, ...autres].map((id) => adresses[id]),
  }
}

/** Le catalogue d'origine du site V2 : 20 produits et 7 recettes. */
export const catalogueOrigine: Catalogue = {
  fiches: [
    ...legumes.map((p) => fiche(p, 'legumes')),
    ...fruits.map((p) => fiche(p, 'fruits')),
    ...frites.map((p) => fiche(p, 'frites')),
  ],
  recettes: recipes.map(recette),
}

const ficheArabe = (f: Fiche, id: string): Fiche => {
  const a = produitsArabe[id]
  return {
    ...f,
    name: a.name,
    the: a.the,
    frozen: a.frozen,
    format: a.format,
    lead: a.lead,
    description: a.description,
    ingredient: a.ingredient,
    prep: a.prep,
    origine: UI.ar.commun.voirSachet,
    conservation: conservationArabe,
    nutrition: f.nutrition.map((n) => ({ ...n, label: nutritionArabe[n.label] })),
    photo: { ...f.photo, alt: a.alt },
    conseils: f.conseils?.map((c, i) => ({ ...c, ...a.conseils![i] })),
    idee: f.idee && a.idee,
  }
}
const recetteArabe = (r: Recette): Recette => ({
  ...r,
  ...recettesArabe[r.slug],
  image: { ...r.image, alt: recettesArabe[r.slug].title },
  time: enMinutes(r.minutes, 'ar'),
  portions: enPersonnes(parseInt(r.portions, 10), 'ar'),
  difficulte: UI.ar.difficultes.easy,
})

/** Le même catalogue en arabe. */
export const catalogueArabe: Catalogue = {
  fiches: Object.keys(produitsArabe).map((id) => ficheArabe(catalogueOrigine.fiches.find((f) => f.slug === adresses[id])!, id)),
  recettes: catalogueOrigine.recettes.map(recetteArabe),
}
