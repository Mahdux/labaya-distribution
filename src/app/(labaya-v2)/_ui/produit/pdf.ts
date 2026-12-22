import { deflateSync } from 'node:zlib'
import { ligneArabe, type Police } from './pdf-arabe'

/*
 * Petit générateur PDF (A4, images JPEG intégrées telles quelles, filtre DCTDecode). Aucune dépendance.
 * - Français : polices standard Helvetica, texte encodé en WinAnsi.
 * - Arabe : police Cairo intégrée au fichier. La page entière est en miroir : le code qui la dessine
 *   compte depuis la marge de début, à gauche en français et à droite en arabe.
 */
export type RGB = [number, number, number]
export const hex = (h: string): RGB => {
  const v = parseInt(h.replace('#', ''), 16)
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]
}

export type Font = 'F1' | 'F2' | 'F3' // Helvetica, Helvetica-Bold, Helvetica-Oblique
const FONT_NAMES: Record<Font, string> = { F1: 'Helvetica', F2: 'Helvetica-Bold', F3: 'Helvetica-Oblique' }

// Largeurs AFM (1/1000 em) des caractères 32 à 126.
const W_REG = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778,
  722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
]
const W_BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778,
  722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333,
  278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
]

const SPECIAL: Record<string, number> = {
  '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94,
  '•': 0x95, '–': 0x96, '—': 0x97, '™': 0x99, 'œ': 0x9c, 'Œ': 0x8c, '−': 0x96,
}
const SPECIAL_W: Record<number, number> = { 0x80: 556, 0x85: 1000, 0x91: 222, 0x92: 222, 0x93: 333, 0x94: 333, 0x95: 350, 0x96: 556, 0x97: 1000, 0x9c: 944, 0x8c: 1000 }

function code(ch: string): number {
  if (ch === '\u202f' || ch === '\u00a0') return 0x20
  if (ch === '\u2011') return 0x2d
  if (SPECIAL[ch] !== undefined) return SPECIAL[ch]
  const c = ch.charCodeAt(0)
  if (c < 256) return c
  return 0x3f // « ? »
}

function charWidth(c: number, font: Font) {
  const table = font === 'F2' ? W_BOLD : W_REG
  if (c >= 32 && c <= 126) return table[c - 32]
  if (SPECIAL_W[c]) return SPECIAL_W[c]
  if (c === 0xb0) return 400 // °
  if (c === 0xab || c === 0xbb) return 556 // « »
  if (c === 0xb7) return 278 // ·
  if (c === 0xd7) return 584 // ×
  if (c >= 0xc0) {
    const base = String.fromCharCode(c).normalize('NFD')[0].charCodeAt(0)
    if (base >= 32 && base <= 126) return table[base - 32]
  }
  return 556
}

function textWidth(s: string, size: number, font: Font) {
  let w = 0
  for (const ch of s) w += charWidth(code(ch), font)
  return (w * size) / 1000
}

function hexString(s: string) {
  let out = '<'
  for (const ch of s) out += code(ch).toString(16).padStart(2, '0')
  return out + '>'
}

/** Texte des propriétés du fichier : en UTF-16, seul encodage qui accepte l'arabe. */
const titre = (s: string) => `<feff${Buffer.from(s, 'utf16le').swap16().toString('hex')}>`

type Img = { data: Buffer; width: number; height: number }

/** Polices arabes : normale et grasse. L'arabe n'a pas d'italique. */
export type PolicesArabes = { normale: Police; grasse: Police }

export class PdfDoc {
  readonly W = 595.28
  readonly H = 841.89
  private pages: string[] = []
  private images: Img[] = []
  private ops: string[] = []
  /** Signes arabes utilisés, par numéro : rend le texte du PDF copiable et cherchable. */
  private signes = new Map<number, string>()

  constructor(private readonly arabe?: PolicesArabes) {}

  private police = (font: Font) => (font === 'F2' ? this.arabe!.grasse : this.arabe!.normale)
  /** Bord gauche réel d'un bloc de largeur `w` placé à `x` de la marge de début. */
  private bord = (x: number, w: number) => (this.arabe ? this.W - x - w : x)

  width(s: string, size: number, font: Font) {
    if (!this.arabe) return textWidth(s, size, font)
    const p = this.police(font)
    return (ligneArabe(s).reduce((w, { code: c }) => w + p.largeur(p.glyphe(c)), 0) * size) / 1000
  }
  wrap(s: string, maxWidth: number, size: number, font: Font) {
    const lines: string[] = []
    for (const para of s.split('\n')) {
      let line = ''
      for (const word of para.split(' ')) {
        const test = line ? line + ' ' + word : word
        if (line && this.width(test, size, font) > maxWidth) {
          lines.push(line)
          line = word
        } else line = test
      }
      lines.push(line)
    }
    return lines
  }

  addPage() {
    if (this.ops.length) this.pages.push(this.ops.join('\n'))
    this.ops = []
  }
  /** Coordonnées depuis le haut de la page. */
  rect(x: number, y: number, w: number, h: number, fill: RGB) {
    this.ops.push(`${fill.join(' ')} rg ${this.bord(x, w)} ${this.H - y - h} ${w} ${h} re f`)
  }
  line(x1: number, y1: number, x2: number, y2: number, color: RGB, width = 0.6) {
    this.ops.push(`${color.join(' ')} RG ${width} w ${this.bord(x1, 0)} ${this.H - y1} m ${this.bord(x2, 0)} ${this.H - y2} l S`)
  }
  /** y = ligne de base. L'espacement des lettres est ignoré en arabe : il couperait les mots. */
  text(s: string, x: number, y: number, size: number, font: Font, color: RGB, spacing = 0) {
    const gauche = this.arabe ? this.bord(x, this.width(s, size, font)) : x
    this.ops.push(
      `BT /${font} ${size} Tf ${this.arabe ? 0 : spacing} Tc ${color.join(' ')} rg 1 0 0 1 ${gauche.toFixed(2)} ${(this.H - y).toFixed(2)} Tm ${this.encoder(s, font)} Tj ET`,
    )
  }
  textRight(s: string, right: number, y: number, size: number, font: Font, color: RGB) {
    this.text(s, right - this.width(s, size, font), y, size, font, color)
  }
  image(img: Img, x: number, y: number, w: number, h: number) {
    let i = this.images.indexOf(img)
    if (i < 0) i = this.images.push(img) - 1
    this.ops.push(`q ${w} 0 0 ${h} ${this.bord(x, w)} ${this.H - y - h} cm /Im${i} Do Q`)
  }

  private encoder(s: string, font: Font) {
    if (!this.arabe) return hexString(s)
    const p = this.police(font)
    const numeros = ligneArabe(s).map((x) => {
      const g = p.glyphe(x.code)
      this.signes.set(g, x.texte)
      return g.toString(16).padStart(4, '0')
    })
    return `<${numeros.join('')}>`
  }

  /** Une police arabe : 5 objets PDF, le premier est celui que les pages utilisent. */
  private policeArabe(p: Police, nom: string, n: number): Array<string | Buffer> {
    const flux = (dict: string, contenu: Buffer) => {
      const z = deflateSync(contenu)
      return Buffer.concat([
        Buffer.from(`<< ${dict} /Filter /FlateDecode /Length ${z.length} >>\nstream\n`, 'latin1'),
        z,
        Buffer.from('\nendstream', 'latin1'),
      ])
    }
    const utf16 = (t: string) => [...Array(t.length).keys()].map((i) => t.charCodeAt(i).toString(16).padStart(4, '0')).join('')
    const lignes = [...this.signes].map(([g, t]) => `<${g.toString(16).padStart(4, '0')}> <${utf16(t)}>`)
    const blocs = []
    for (let i = 0; i < lignes.length; i += 100) {
      const bloc = lignes.slice(i, i + 100)
      blocs.push(`${bloc.length} beginbfchar\n${bloc.join('\n')}\nendbfchar`)
    }
    const cmap = `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<0000> <ffff>
endcodespacerange
${blocs.join('\n')}
endcmap
CMapName currentdict /CMap defineresource pop
end
end`
    const largeurs = [...Array(p.nombre).keys()].map(p.largeur).join(' ')
    return [
      `<< /Type /Font /Subtype /Type0 /BaseFont /${nom} /Encoding /Identity-H /DescendantFonts [${n + 1} 0 R] /ToUnicode ${n + 4} 0 R >>`,
      `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nom} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${n + 2} 0 R /CIDToGIDMap /Identity /W [0 [${largeurs}]] >>`,
      `<< /Type /FontDescriptor /FontName /${nom} /Flags 4 /FontBBox [-600 -600 2000 1400] /ItalicAngle 0 /Ascent 1303 /Descent -571 /CapHeight 700 /StemV 80 /FontFile2 ${n + 3} 0 R >>`,
      flux(`/Length1 ${p.fichier.length}`, p.fichier),
      flux('', Buffer.from(cmap, 'latin1')),
    ]
  }

  toBuffer(meta: { title: string; author: string }) {
    this.addPage()
    const objs: Buffer[] = []
    const add = (b: string | Buffer) => objs.push(typeof b === 'string' ? Buffer.from(b, 'latin1') : b) // numéro = index + 1
    const fontBase = 3
    const polices: Array<string | Buffer> = this.arabe
      ? [
          ...this.policeArabe(this.arabe.normale, 'LBYAAA+Cairo', fontBase),
          ...this.policeArabe(this.arabe.grasse, 'LBYAAB+Cairo-Bold', fontBase + 5),
        ]
      : (['F1', 'F2', 'F3'] as Font[]).map(
          (f) => `<< /Type /Font /Subtype /Type1 /BaseFont /${FONT_NAMES[f]} /Encoding /WinAnsiEncoding >>`,
        )
    const [f1, f2, f3] = this.arabe ? [fontBase, fontBase + 5, fontBase] : [fontBase, fontBase + 1, fontBase + 2]
    const imgBase = fontBase + polices.length
    const pageBase = imgBase + this.images.length
    const kids = this.pages.map((_, i) => `${pageBase + i * 2} 0 R`).join(' ')
    add(`<< /Type /Catalog /Pages 2 0 R /Lang (${this.arabe ? 'ar' : 'fr'}) >>`)
    add(`<< /Type /Pages /Kids [${kids}] /Count ${this.pages.length} >>`)
    polices.forEach(add)
    for (const img of this.images)
      add(
        Buffer.concat([
          Buffer.from(
            `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.data.length} >>\nstream\n`,
            'latin1',
          ),
          img.data,
          Buffer.from('\nendstream', 'latin1'),
        ]),
      )
    const xobjects = this.images.map((_, i) => `/Im${i} ${imgBase + i} 0 R`).join(' ')
    this.pages.forEach((content, i) => {
      add(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> /XObject << ${xobjects} >> >> /Contents ${pageBase + i * 2 + 1} 0 R >>`,
      )
      add(`<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`)
    })
    add(`<< /Title ${titre(meta.title)} /Author ${titre(meta.author)} /Producer (LaBaya V2) >>`)
    const infoRef = objs.length

    const parts: Buffer[] = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')]
    const offsets: number[] = []
    let pos = parts[0].length
    objs.forEach((o, i) => {
      offsets.push(pos)
      const chunk = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`, 'latin1'), o, Buffer.from('\nendobj\n', 'latin1')])
      parts.push(chunk)
      pos += chunk.length
    })
    let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
    for (const off of offsets) xref += `${String(off).padStart(10, '0')} 00000 n \n`
    xref += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${infoRef} 0 R >>\nstartxref\n${pos}\n%%EOF`
    parts.push(Buffer.from(xref, 'latin1'))
    return Buffer.concat(parts)
  }
}
