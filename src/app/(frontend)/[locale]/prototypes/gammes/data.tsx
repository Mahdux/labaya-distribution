// PROTOTYPE : à supprimer après le choix. Textes à valider par le client.
import type { ReactNode } from 'react'

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** Pictogrammes au trait 1,75 px, comme les étapes de l'accueil. En attendant les vraies photos. */
export const ICONS: Record<string, ReactNode> = {
  legumes: (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...S}>
      <path d="M14 34c-4-6-3-14 4-18 6 4 7 12 3 18" /><path d="M18 16v20M18 26l-3-3M18 22l3-3" />
      <circle cx="31" cy="32" r="5" /><circle cx="36" cy="24" r="4" /><path d="M27 20c2-3 6-4 9-3" />
    </svg>
  ),
  mijoter: (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...S}>
      <path d="M9 24h30v6a10 10 0 0 1-10 10H19A10 10 0 0 1 9 30v-6Z" /><path d="M5 26h4M39 26h4M14 24c0-3 4-4 10-4s10 1 10 4" />
      <path d="M18 14c0-2 2-3 2-5M24 14c0-2 2-3 2-5M30 14c0-2 2-3 2-5" />
    </svg>
  ),
  fruits: (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...S}>
      <path d="M24 16c-8 0-12 5-11 11 1 7 6 13 11 13s10-6 11-13c1-6-3-11-11-11Z" />
      <path d="M18 14l6 3 6-3M24 17V9" /><path d="M20 25v.5M28 25v.5M24 30v.5M19 33v.5M29 33v.5" />
    </svg>
  ),
  pommes: (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...S}>
      <path d="M12 26c0-8 5-13 12-13 8 0 13 4 13 11 0 8-6 13-13 13-7 0-12-4-12-11Z" />
      <path d="M19 22v.5M27 20v.5M30 28v.5M21 30v.5" /><path d="M7 41h34" />
    </svg>
  ),
}

type Range = { id: keyof typeof ICONS; name: string; text: string; usage: string }

export const COPY: Record<'fr' | 'ar', { title: string; lead: string; text: string; usageLabel: string; cta: string; ranges: Range[] }> = {
  fr: {
    title: 'Nos quatre produits distribués',
    lead: 'Quatre gammes complémentaires, un même niveau d’exigence.',
    text: 'Chaque produit couvre un usage précis en cuisine, du légume prêt à mijoter aux fruits surgelés et pommes de terre calibrées.',
    usageLabel: 'En cuisine',
    cta: 'Voir la gamme',
    ranges: [
      { id: 'legumes', name: 'Légumes surgelés', text: 'Petits pois, haricots verts, épinards : récoltés en saison puis surgelés, prêts à cuire sans épluchage.', usage: 'Accompagnements, soupes, couscous' },
      { id: 'mijoter', name: 'Légumes prêts à mijoter', text: 'Mélanges de légumes déjà coupés, qui passent directement du sachet à la marmite.', usage: 'Tajines, chorba, ragoûts' },
      { id: 'fruits', name: 'Fruits surgelés', text: 'Fraises, framboises et autres fruits entiers, surgelés un à un pour se doser facilement.', usage: 'Desserts, jus, pâtisserie' },
      { id: 'pommes', name: 'Pommes de terre calibrées', text: 'Pommes de terre de taille régulière, pour une cuisson égale d’une portion à l’autre.', usage: 'Friture, four, restauration' },
    ],
  },
  ar: {
    title: 'منتجاتنا الأربعة الموزَّعة',
    lead: 'أربع تشكيلات متكاملة، بنفس مستوى الجودة.',
    text: 'كل منتج يلبي استعمالاً محدداً في المطبخ، من الخضر الجاهزة للطهي على نار هادئة إلى الفواكه المجمدة والبطاطا المعايَرة.',
    usageLabel: 'في المطبخ',
    cta: 'اكتشفوا التشكيلة',
    ranges: [
      { id: 'legumes', name: 'خضروات مجمدة', text: 'جلبانة، لوبيا خضراء، سبانخ: تُقطف في موسمها ثم تُجمَّد، جاهزة للطهي دون تقشير.', usage: 'أطباق جانبية، شوربة، كسكسي' },
      { id: 'mijoter', name: 'خضر جاهزة للطهي', text: 'خلطات خضر مقطعة مسبقاً، تنتقل مباشرة من الكيس إلى القدر.', usage: 'طواجن، شربة، مرق' },
      { id: 'fruits', name: 'فواكه مجمدة', text: 'فراولة وتوت وفواكه أخرى كاملة، مجمدة حبةً حبة لسهولة المقادير.', usage: 'حلويات، عصائر، مرطبات' },
      { id: 'pommes', name: 'بطاطا معايَرة', text: 'بطاطا بحجم منتظم، لطهي متساوٍ من حصة إلى أخرى.', usage: 'قلي، فرن، مطاعم' },
    ],
  },
}
