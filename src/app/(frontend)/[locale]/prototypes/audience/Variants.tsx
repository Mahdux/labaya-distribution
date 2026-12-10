import Image from 'next/image'

import { Link } from '@/i18n/navigation'

import s from './proto.module.css'

export type Card = {
  id: 'pro' | 'home'
  title: string
  text: string
  cta: string
  ctaHref: string
  link: string
  linkHref: string
  image: string
  primary: boolean
}

function Actions({ card }: { card: Card }) {
  return (
    <div className={s.actions}>
      <Link href={card.ctaHref} className={`${s.button} ${card.primary ? s.primary : s.secondary}`}>
        {card.cta}
      </Link>
      <Link href={card.linkHref} className={s.link}>
        {card.link}
      </Link>
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="page-section bg-brand" aria-labelledby="proto-audience">
      <div className="page-container">
        <h2 id="proto-audience" className="sr-only">
          {label}
        </h2>
        {children}
      </div>
    </section>
  )
}

/** Colonnes : deux cartes côte à côte, photo en bandeau au-dessus du texte. */
export function Colonnes({ cards, label }: { cards: Card[]; label: string }) {
  return (
    <Section label={label}>
      <ul className={`${s.list} ${s.twoUp}`}>
        {cards.map((card) => (
          <li key={card.id}>
            <article className={`${s.card} ${s.colonnes}`} data-audience={card.id}>
              <div className={s.banner}>
                <Image src={card.image} alt="" fill sizes="(min-width: 64rem) 36rem, 100vw" className={s.photo} />
              </div>
              <div className={s.body}>
                <h3 className={`type-h3 ${s.title}`}>{card.title}</h3>
                <p className={`type-body ${s.text}`}>{card.text}</p>
                <Actions card={card} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** Immersif : la photo remplit la carte, le texte sur un panneau ivoire posé en bas. */
export function Immersif({ cards, label }: { cards: Card[]; label: string }) {
  return (
    <Section label={label}>
      <ul className={`${s.list} ${s.twoUp}`}>
        {cards.map((card) => (
          <li key={card.id}>
            <article className={s.immersif} data-audience={card.id}>
              <Image src={card.image} alt="" fill sizes="(min-width: 64rem) 50vw, 100vw" className={s.photo} />
              <div className={s.panel}>
                <h3 className={`type-h3 ${s.title}`}>{card.title}</h3>
                <p className={`type-body ${s.text}`}>{card.text}</p>
                <Actions card={card} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** Compact : deux colonnes, photo en vignette à côté du titre ; la carte reste basse. */
export function Compact({ cards, label }: { cards: Card[]; label: string }) {
  return (
    <Section label={label}>
      <ul className={`${s.list} ${s.twoUp}`}>
        {cards.map((card) => (
          <li key={card.id}>
            <article className={`${s.card} ${s.compact}`} data-audience={card.id}>
              <div className={s.head}>
                <div className={s.thumb}>
                  <Image src={card.image} alt="" fill sizes="5rem" className={s.photo} />
                </div>
                <h3 className={`type-h3 ${s.title}`}>{card.title}</h3>
              </div>
              <p className={`type-body ${s.text}`}>{card.text}</p>
              <Actions card={card} />
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}
