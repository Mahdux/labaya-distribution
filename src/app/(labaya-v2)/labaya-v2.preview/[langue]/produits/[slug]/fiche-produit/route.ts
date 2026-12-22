import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import { LANGUES, remplacer, type Langue } from '@/v2/langue'
import { conseilsDuProduit, ideeDuProduit, packLabel } from '@/v2/produit'
import { sansMarques } from '@/v2/texte'
import { UI } from '@/v2/ui'
import { PdfDoc, hex, type PolicesArabes } from '../../../../../_ui/produit/pdf'
import { lirePolice } from '../../../../../_ui/produit/pdf-arabe'

// Un PDF par produit, gardé en cache comme les pages : refait quand un contenu change dans le
// back-office, au plus tard toutes les heures.
export const dynamic = 'force-static'
export const revalidate = 3600
export async function generateStaticParams() {
  const { fiches } = await getCatalogue('fr')
  return LANGUES.flatMap((langue) => fiches.map(({ slug }) => ({ langue, slug })))
}

const PUBLIC = path.join(process.cwd(), 'public')
// Dossier des fichiers envoyés dans le back-office (collection Médias).
const MEDIAS = path.join(process.cwd(), 'media')
const URL_MEDIAS = '/api/media/file/'
const fichier = (src: string) =>
  src.startsWith(URL_MEDIAS)
    ? path.join(MEDIAS, path.basename(decodeURIComponent(src.slice(URL_MEDIAS.length).split('?')[0])))
    : path.join(PUBLIC, src)

const GREEN = hex('#113d32')
const GOLD = hex('#855f22') // token --bronze : lisible sur blanc (5,7:1)
const GOLD_LIGHT = hex('#ccb075')
const IVORY = hex('#f9f6f0')
const INK = hex('#1f2b27')
const MUTED = hex('#5b6763')
const RULE = hex('#e2ddd2')

async function jpeg(src: string, width: number, background = '#ffffff', height?: number) {
  const file = await readFile(fichier(src))
  const { data, info } = await sharp(file, { density: 300 })
    .resize({ width, height, fit: 'cover', withoutEnlargement: false })
    .flatten({ background })
    .jpeg({ quality: 84 })
    .toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

async function policesArabes(): Promise<PolicesArabes> {
  const lire = async (graisse: 400 | 700) =>
    lirePolice(await readFile(path.join(PUBLIC, `labaya-v2/polices/cairo-pdf-${graisse}-v1.ttf`)))
  const [normale, grasse] = await Promise.all([lire(400), lire(700)])
  return { normale, grasse }
}

export async function GET(_req: Request, { params }: { params: Promise<{ langue: string; slug: string }> }) {
  const { slug, ...p } = await params
  const langue: Langue = p.langue === 'ar' ? 'ar' : 'fr'
  const ui = UI[langue]
  const [catalogue, t, { email }] = await Promise.all([getCatalogue(langue), getPage('ficheProduit', langue), getReglages(langue)])
  const f = catalogue.fiches.find((x) => x.slug === slug)
  if (!f) return new Response('Fiche introuvable', { status: 404 })

  const doc = new PdfDoc(langue === 'ar' ? await policesArabes() : undefined)
  const pack = packLabel(f)
  const M = 42
  const R = doc.W - M
  const r = ideeDuProduit(f, catalogue, langue)
  const nbPages = r ? 2 : 1
  const [logo, photo, dish] = await Promise.all([
    jpeg('/labaya-v2/assets/labaya-blanc.svg', 420, '#113d32'),
    jpeg(f.photo.src, 600, '#ffffff', 810),
    r ? jpeg(r.image.src, 900, '#ffffff', 450) : null,
  ])
  const date = new Date().toLocaleDateString(langue === 'ar' ? 'ar-TN' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  const header = (right: string) => {
    doc.rect(0, 0, doc.W, 84, GREEN)
    const logoH = 38
    doc.image(logo, M, 23, (logo.width / logo.height) * logoH, logoH)
    doc.textRight(ui.fichePdf.titre, R, 38, 9, 'F2', GOLD_LIGHT)
    doc.textRight(right, R, 54, 9, 'F1', IVORY)
  }
  const footer = (page: number) => {
    const fy = doc.H - 46
    doc.line(M, fy - 14, R, fy - 14, RULE)
    doc.text(remplacer(ui.fichePdf.pied, { email }), M, fy, 8.5, 'F2', GREEN)
    doc.text(
      ui.fichePdf.note,
      M,
      fy + 13,
      8,
      'F1',
      MUTED,
    )
    doc.textRight(remplacer(ui.fichePdf.edition, { date, page, total: nbPages }), R, fy, 8, 'F1', MUTED)
  }

  header(ui.famillesSurgelees[f.family])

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
  for (const line of doc.wrap(f.name, colW, 26, 'F2')) {
    doc.text(line, M, y, 26, 'F2', GREEN)
    y += 30
  }
  doc.text(f.frozen, M, y - 4, 18, 'F3', GOLD)
  y += 22
  for (const line of doc.wrap(f.lead, colW, 10.5, 'F1')) {
    doc.text(line, M, y, 10.5, 'F1', INK)
    y += 15
  }

  // Caractéristiques
  y += 12
  const features: Array<[string, string]> = [
    [ui.produit.marque, f.brand],
    ...(pack ? [[ui.produit.conditionnement, pack] as [string, string]] : []),
    [ui.produit.conservation, f.conservation],
    ...(f.prep ? [[ui.commun.preparation, f.prep] as [string, string]] : []),
    [ui.produit.origine, f.origine],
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
  heading(ui.commun.ingredients)
  for (const line of doc.wrap(f.ingredient, R - M, 10, 'F1')) {
    doc.text(line, M, y, 10, 'F1', INK)
    y += 14
  }
  y += 16

  // Valeurs nutritionnelles (gauche) + conservation (droite)
  const top = y
  const tableW = 270
  heading(ui.fichePdf.nutrition)
  doc.rect(M, y - 12, tableW, 18, GREEN)
  doc.text(ui.produit.valeurs, M + 8, y, 8.5, 'F2', IVORY)
  doc.textRight(ui.produit.pour100, M + tableW - 8, y, 8.5, 'F2', IVORY)
  y += 18
  f.nutrition.forEach(({ label: k, value: val, detail: sub }, i) => {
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
  doc.text(ui.produit.conservation, cx, cy, 12.5, 'F2', GREEN)
  doc.rect(cx, cy + 6, 28, 1.6, GOLD_LIGHT)
  cy += 24
  for (const c of t.conservation.liste) {
    doc.text(c.titre, cx, cy, 9.5, 'F2', INK)
    cy += 13
    for (const line of doc.wrap(c.texte, cw, 9, 'F1')) {
      doc.text(line, cx, cy, 9, 'F1', MUTED)
      cy += 12.5
    }
    cy += 8
  }
  y = Math.max(nutritionBottom, cy) + 18

  // Cuisson / utilisation : trois colonnes
  heading(sansMarques(f.family === 'fruits' ? t.cuisson.titreFruits : t.cuisson.titre))
  const tips = conseilsDuProduit(f, t)
  const gap = 16
  const tw = (R - M - gap * 2) / 3
  let maxY = y
  tips.forEach((c, i) => {
    const x = M + i * (tw + gap)
    let ty = y
    doc.rect(x, ty - 12, tw, 2, GOLD_LIGHT)
    ty += 6
    doc.text(c.titre, x, ty, 9.5, 'F2', INK)
    ty += 14
    for (const line of doc.wrap(c.texte, tw, 9, 'F1')) {
      doc.text(line, x, ty, 9, 'F1', MUTED)
      ty += 12.5
    }
    maxY = Math.max(maxY, ty)
  })
  y = maxY + 10

  footer(1)

  // Page 2 : l’idée recette
  if (r && dish) {
    doc.addPage()
    header(ui.produit.idee)
    y = 128
    doc.text(ui.produit.idee.toUpperCase(), M, y, 8.5, 'F2', GOLD, 0.9)
    y += 28
    for (const line of doc.wrap(r.title, R - M, 22, 'F2')) {
      doc.text(line, M, y, 22, 'F2', GREEN)
      y += 26
    }
    doc.text(`${r.time}  ·  ${r.portions}  ·  ${r.difficulte}`, M, y, 10, 'F1', MUTED)
    y += 18
    const dishH = ((R - M) / dish.width) * dish.height
    doc.image(dish, M, y, R - M, dishH)
    y += dishH + 32
    const half = (R - M - 28) / 2
    const startY = y
    heading(ui.commun.ingredients)
    for (const item of r.ingredients) {
      const lines = doc.wrap(item, half - 14, 10, 'F1')
      doc.rect(M, y - 4, 3.5, 3.5, GOLD_LIGHT)
      lines.forEach((line, k) => doc.text(line, M + 12, y + k * 14, 10, 'F1', INK))
      y += lines.length * 14 + 5
    }
    y = startY
    const px = M + half + 28
    doc.text(ui.commun.preparation, px, y, 12.5, 'F2', GREEN)
    doc.rect(px, y + 6, 28, 1.6, GOLD_LIGHT)
    y += 24
    r.steps.forEach((step, k) => {
      doc.text(String(k + 1), px, y, 10, 'F2', GOLD)
      const lines = doc.wrap(step, half - 18, 10, 'F1')
      lines.forEach((line, n) => doc.text(line, px + 16, y + n * 14, 10, 'F1', INK))
      y += lines.length * 14 + 8
    })
    footer(2)
  }

  const pdf = doc.toBuffer({ title: remplacer(ui.fichePdf.document, { nom: `${f.name} ${f.brand}` }), author: 'LaBaya Distribution' })
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="fiche-${f.slug}-labaya${langue === 'fr' ? '' : `-${langue}`}.pdf"`,
      'Cache-Control': 'public, max-age=3600',
      // Google doit proposer la page du produit, pas son PDF.
      'X-Robots-Tag': 'noindex',
    },
  })
}
