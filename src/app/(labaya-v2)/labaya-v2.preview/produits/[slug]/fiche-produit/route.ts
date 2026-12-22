import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { recipes } from '../../../../_ui/recettes/recipes'
import {
  cookingTips,
  fallbackRecipe,
  familyLabel,
  adresseProduit,
  ficheByAdresse,
  fiches,
  fmt,
  packLabel,
  storageTips,
} from '../../../../_ui/produit/fiches'
import { PdfDoc, hex, wrap } from '../../../../_ui/produit/pdf'

// Un PDF par produit, généré une seule fois à la construction du site : aucun calcul
// par visite. La date d’édition est donc celle de la mise en ligne.
export const dynamic = 'force-static'
export const dynamicParams = false
export function generateStaticParams() {
  return fiches.map((f) => ({ slug: adresseProduit(f.id) }))
}

const PUBLIC = path.join(process.cwd(), 'public')
const GREEN = hex('#113d32')
const GOLD = hex('#855f22') // token --bronze : lisible sur blanc (5,7:1)
const GOLD_LIGHT = hex('#ccb075')
const IVORY = hex('#f9f6f0')
const INK = hex('#1f2b27')
const MUTED = hex('#5b6763')
const RULE = hex('#e2ddd2')

async function jpeg(publicPath: string, width: number, background = '#ffffff', height?: number) {
  const file = await readFile(path.join(PUBLIC, publicPath))
  const { data, info } = await sharp(file, { density: 300 })
    .resize({ width, height, fit: 'cover', withoutEnlargement: false })
    .flatten({ background })
    .jpeg({ quality: 84 })
    .toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const f = ficheByAdresse((await params).slug)
  if (!f) return new Response('Fiche introuvable', { status: 404 })

  const doc = new PdfDoc()
  const pack = packLabel(f)
  const M = 42
  const R = doc.W - M
  const r = recipes.find((x) => x.id === f.recipe) ?? fallbackRecipe(f)
  const [logo, photo, dish] = await Promise.all([
    jpeg('/labaya-v2/assets/labaya-blanc.svg', 420, '#113d32'),
    jpeg(f.photo, 600, '#ffffff', 810),
    jpeg(r.image, 900, '#ffffff', 450),
  ])
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  const header = (right: string) => {
    doc.rect(0, 0, doc.W, 84, GREEN)
    const logoH = 38
    doc.image(logo, M, 23, (logo.width / logo.height) * logoH, logoH)
    doc.textRight('FICHE PRODUIT', R, 38, 9, 'F2', GOLD_LIGHT)
    doc.textRight(right, R, 54, 9, 'F1', IVORY)
  }
  const footer = (page: number) => {
    const fy = doc.H - 46
    doc.line(M, fy - 14, R, fy - 14, RULE)
    doc.text('LaBaya Distribution  ·  contact@labaya.tn  ·  Tunisie', M, fy, 8.5, 'F2', GREEN)
    doc.text(
      'Valeurs nutritionnelles indicatives (table Ciqual). L’étiquette du sachet fait foi. Visuels non contractuels.',
      M,
      fy + 13,
      8,
      'F1',
      MUTED,
    )
    doc.textRight(`Édition du ${date}  ·  ${page}/2`, R, fy, 8, 'F1', MUTED)
  }

  header(familyLabel[f.family])

  // Photo à droite
  const imgW = 200
  const imgH = 270
  const imgX = R - imgW
  doc.rect(imgX - 8, 108, imgW + 16, imgH + 16, IVORY)
  doc.image(photo, imgX, 116, imgW, imgH)

  // Titre et accroche à gauche
  const colW = imgX - 24 - M
  let y = 128
  doc.text(f.brand.toUpperCase(), M, y, 8.5, 'F2', GOLD, 0.9)
  y += 30
  for (const line of wrap(f.name, colW, 26, 'F2')) {
    doc.text(line, M, y, 26, 'F2', GREEN)
    y += 30
  }
  doc.text(f.frozen, M, y - 4, 18, 'F3', GOLD)
  y += 22
  for (const line of wrap(f.lead, colW, 10.5, 'F1')) {
    doc.text(line, M, y, 10.5, 'F1', INK)
    y += 15
  }

  // Caractéristiques
  y += 12
  const features: Array<[string, string]> = [
    ['Marque', f.brand],
    ...(pack ? [['Conditionnement', pack] as [string, string]] : []),
    ['Conservation', '−18 °C'],
    ['Préparation', f.prep],
    ['Origine', 'Voir le sachet'],
  ]
  for (const [k, v] of features) {
    doc.line(M, y - 11, M + colW, y - 11, RULE)
    doc.text(k, M, y + 2, 9, 'F1', MUTED)
    doc.textRight(v, M + colW, y + 2, 9.5, 'F2', INK)
    y += 22
  }
  doc.line(M, y - 11, M + colW, y - 11, RULE)

  y = Math.max(y, 116 + imgH + 16) + 26

  // Ingrédients
  const heading = (t: string) => {
    doc.text(t, M, y, 12.5, 'F2', GREEN)
    doc.rect(M, y + 6, 28, 1.6, GOLD_LIGHT)
    y += 24
  }
  heading('Ingrédients')
  for (const line of wrap(f.ingredient, R - M, 10, 'F1')) {
    doc.text(line, M, y, 10, 'F1', INK)
    y += 14
  }
  y += 16

  // Valeurs nutritionnelles (gauche) + conservation (droite)
  const top = y
  const tableW = 270
  heading('Valeurs nutritionnelles')
  const v = f.nutrition
  const rows: Array<[string, string, boolean?]> = [
    ['Énergie', `${v.kj} kJ / ${v.kcal} kcal`],
    ['Matières grasses', `${fmt(v.fat)} g`],
    ['dont acides gras saturés', `${fmt(v.sat)} g`, true],
    ['Glucides', `${fmt(v.carbs)} g`],
    ['dont sucres', `${fmt(v.sugars)} g`, true],
    ['Fibres alimentaires', `${fmt(v.fiber)} g`],
    ['Protéines', `${fmt(v.protein)} g`],
    ['Sel', `${fmt(v.salt)} g`],
  ]
  doc.rect(M, y - 12, tableW, 18, GREEN)
  doc.text('Valeurs moyennes', M + 8, y, 8.5, 'F2', IVORY)
  doc.textRight('Pour 100 g', M + tableW - 8, y, 8.5, 'F2', IVORY)
  y += 18
  rows.forEach(([k, val, sub], i) => {
    if (i % 2 === 0) doc.rect(M, y - 12, tableW, 18, IVORY)
    doc.text(k, M + (sub ? 20 : 8), y, 9, sub ? 'F3' : 'F1', sub ? MUTED : INK)
    doc.textRight(val, M + tableW - 8, y, 9, 'F2', INK)
    y += 18
  })
  const nutritionBottom = y

  // Conservation
  const cx = M + tableW + 28
  const cw = R - cx
  let cy = top
  doc.text('Conservation', cx, cy, 12.5, 'F2', GREEN)
  doc.rect(cx, cy + 6, 28, 1.6, GOLD_LIGHT)
  cy += 24
  for (const t of storageTips) {
    doc.text(t.title, cx, cy, 9.5, 'F2', INK)
    cy += 13
    for (const line of wrap(t.text, cw, 9, 'F1')) {
      doc.text(line, cx, cy, 9, 'F1', MUTED)
      cy += 12.5
    }
    cy += 8
  }
  y = Math.max(nutritionBottom, cy) + 18

  // Cuisson / utilisation : trois colonnes
  heading(f.family === 'fruits' ? 'Conseils d’utilisation' : 'Conseils de cuisson')
  const tips = cookingTips(f)
  const gap = 16
  const tw = (R - M - gap * 2) / 3
  let maxY = y
  tips.forEach((t, i) => {
    const x = M + i * (tw + gap)
    let ty = y
    doc.rect(x, ty - 12, tw, 2, GOLD_LIGHT)
    ty += 6
    doc.text(t.title, x, ty, 9.5, 'F2', INK)
    ty += 14
    for (const line of wrap(t.text, tw, 9, 'F1')) {
      doc.text(line, x, ty, 9, 'F1', MUTED)
      ty += 12.5
    }
    maxY = Math.max(maxY, ty)
  })
  y = maxY + 10

  footer(1)

  // Page 2 : l’idée recette
  doc.addPage()
  header('L’idée recette')
  y = 128
  doc.text('L’IDÉE RECETTE', M, y, 8.5, 'F2', GOLD, 0.9)
  y += 28
  for (const line of wrap(r.title, R - M, 22, 'F2')) {
    doc.text(line, M, y, 22, 'F2', GREEN)
    y += 26
  }
  doc.text(`${r.time}  ·  ${r.portions}  ·  Facile`, M, y, 10, 'F1', MUTED)
  y += 18
  const dishH = ((R - M) / dish.width) * dish.height
  doc.image(dish, M, y, R - M, dishH)
  y += dishH + 32
  const half = (R - M - 28) / 2
  const startY = y
  heading('Ingrédients')
  for (const item of r.ingredients) {
    const lines = wrap(item, half - 14, 10, 'F1')
    doc.rect(M, y - 4, 3.5, 3.5, GOLD_LIGHT)
    lines.forEach((line, k) => doc.text(line, M + 12, y + k * 14, 10, 'F1', INK))
    y += lines.length * 14 + 5
  }
  y = startY
  const px = M + half + 28
  doc.text('Préparation', px, y, 12.5, 'F2', GREEN)
  doc.rect(px, y + 6, 28, 1.6, GOLD_LIGHT)
  y += 24
  r.steps.forEach((step, k) => {
    doc.text(String(k + 1), px, y, 10, 'F2', GOLD)
    const lines = wrap(step, half - 18, 10, 'F1')
    lines.forEach((line, n) => doc.text(line, px + 16, y + n * 14, 10, 'F1', INK))
    y += lines.length * 14 + 8
  })
  footer(2)

  const pdf = doc.toBuffer({ title: `Fiche produit · ${f.name} ${f.brand}`, author: 'LaBaya Distribution' })
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="fiche-${f.id}-labaya.pdf"`,
      'Cache-Control': 'public, max-age=3600',
      // Google doit proposer la page du produit, pas son PDF.
      'X-Robots-Tag': 'noindex',
    },
  })
}
