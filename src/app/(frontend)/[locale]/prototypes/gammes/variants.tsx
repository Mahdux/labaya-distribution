// PROTOTYPE : trois directions pour la section « Nos quatre produits distribués ».
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'

import { COPY, ICONS } from './data'

type C = (typeof COPY)['fr']

function Intro({ c, onGreen = false }: { c: C; onGreen?: boolean }) {
  return (
    <div className="max-w-2xl">
      <h2 id="ranges-title" className={`text-[26px] font-bold lg:text-4xl ${onGreen ? 'text-white' : 'text-brand'}`}>{c.title}</h2>
      <p className={`mt-3 text-lg font-semibold ${onGreen ? 'text-gold' : 'text-ink'}`}>{c.lead}</p>
      <p className={`mt-2 ${onGreen ? 'text-white/85' : 'text-muted'}`}>{c.text}</p>
    </div>
  )
}

/** 1. Grille : quatre cartes égales, illustration sur fond sable. */
export function VariantGrid({ c }: { c: C }) {
  return (
    <section aria-labelledby="ranges-title">
      <Container className="py-14 lg:py-20">
        <Intro c={c} />
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {c.ranges.map((r) => (
            <li key={r.id} className="product-card relative flex flex-col rounded-lg bg-white">
              <div className="grid aspect-[4/3] place-items-center rounded-t-lg bg-sand text-brand">
                <span className="size-16 sm:size-20">{ICONS[r.id]}</span>
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <h3 className="text-base font-semibold leading-snug text-brand sm:text-lg">
                  <Link href="/produits" className="product-card-link underline-offset-4 after:absolute after:inset-0 after:rounded-lg after:content-['']">{r.name}</Link>
                </h3>
                <p className="mt-1.5 text-[15px] text-muted">{r.text}</p>
                <p className="mt-auto pt-4 text-sm font-medium text-gold-700">{r.usage}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

/** 2. Éditorial : liste en lignes, grande illustration, texte large, filet beige entre les gammes. */
export function VariantEditorial({ c }: { c: C }) {
  return (
    <section aria-labelledby="ranges-title">
      <Container className="py-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start"><Intro c={c} /></div>
          <ul className="border-t-2 border-gold">
            {c.ranges.map((r) => (
              <li key={r.id} className="grid grid-cols-[64px_1fr] items-start gap-5 border-b border-line py-6 sm:grid-cols-[96px_1fr] sm:gap-8 sm:py-8">
                <span className="grid aspect-square place-items-center rounded-lg bg-sand p-3 text-brand sm:p-5">{ICONS[r.id]}</span>
                <div>
                  <h3 className="text-[21px] font-bold text-brand lg:text-[26px]">{r.name}</h3>
                  <p className="mt-2 max-w-prose text-ink">{r.text}</p>
                  <dl className="mt-3 flex flex-wrap gap-x-2 text-[15px]">
                    <dt className="font-semibold text-muted">{c.usageLabel} :</dt>
                    <dd className="text-ink">{r.usage}</dd>
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Link href="/produits" className="btn mt-10 inline-flex h-12 items-center rounded-md bg-brand px-6 font-semibold text-white hover:bg-brand-700 lg:ms-[calc(33.333%+1.333rem)]">{c.cta}</Link>
      </Container>
    </section>
  )
}

/** 3. Champ vert : prolonge le vert de l'accueil, tuiles plus sombres, défilement latéral sur téléphone. */
export function VariantGreen({ c }: { c: C }) {
  return (
    <section aria-labelledby="ranges-title" className="bg-brand text-white">
      <Container className="py-14 lg:py-20">
        <Intro c={c} onGreen />
        <ul className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 [scrollbar-width:none]">
          {c.ranges.map((r) => (
            <li key={r.id} className="relative flex w-[78%] shrink-0 snap-start flex-col rounded-lg border border-white/15 bg-brand-700 p-5 transition-colors duration-150 ease-[ease] sm:w-auto [@media(hover:hover)_and_(pointer:fine)]:hover:border-gold">
              <span className="grid size-16 place-items-center rounded-full border border-gold text-gold"><span className="size-10">{ICONS[r.id]}</span></span>
              <h3 className="mt-6 text-lg font-semibold">
                <Link href="/produits" className="after:absolute after:inset-0 after:rounded-lg after:content-['']">{r.name}</Link>
              </h3>
              <p className="mt-2 text-white/85">{r.text}</p>
              <p className="mt-auto border-t border-white/15 pt-4 text-sm font-medium text-gold">{r.usage}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
