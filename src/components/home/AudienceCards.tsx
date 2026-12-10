import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'

import s from './AudienceCards.module.css'

type Audience = 'pro' | 'home'

/** Contenu saisi dans le back-office (Page d'accueil › Professionnel / Particulier). Champ vide : texte d'origine. */
export type AudienceContent = Partial<
  Record<Audience, { image?: string; title?: string; text?: string; cta?: string; link?: string }>
>

const CARDS: ReadonlyArray<{
  id: Audience
  image: string
  cta: string
  link: string
  primary: boolean
}> = [
  { id: 'pro', image: '/home/audience-pro.webp', cta: '/espace-pro/devis', link: '/espace-pro/partenariat', primary: true },
  { id: 'home', image: '/home/audience-home.webp', cta: '/produits', link: '/recettes', primary: false },
]

/**
 * Les deux accès de l'accueil, professionnels et particuliers. Composant serveur, sans JavaScript côté
 * navigateur : le survol ne fait que changer des couleurs, rien d'autre n'est recalculé.
 */
export async function AudienceCards({ content = {} }: { content?: AudienceContent }) {
  const t = await getTranslations('home')

  return (
    <section className="page-section bg-brand" aria-labelledby="home-audience">
      <div className="page-container">
        <h2 id="home-audience" className="sr-only">
          {t('doorsLabel')}
        </h2>
        <ul className={s.list}>
          {CARDS.map((card) => {
            const c = content[card.id] ?? {}
            const titleId = `audience-${card.id}`
            return (
              <li key={card.id}>
                <article className={s.card} data-audience={card.id} aria-labelledby={titleId}>
                  <div className={s.body}>
                    <h3 id={titleId} className={`type-h3 ${s.title}`}>
                      {c.title ?? t(`${card.id}DoorTitle`)}
                    </h3>
                    <p className={`type-body ${s.text}`}>{c.text ?? t(`${card.id}DoorText`)}</p>
                    <div className={s.actions}>
                      <Link
                        href={card.cta}
                        className={`${s.button} ${card.primary ? s.primary : s.secondary}`}
                      >
                        {c.cta ?? t(`${card.id}DoorCta`)}
                      </Link>
                      <Link href={card.link} className={s.link}>
                        {c.link ?? t(`${card.id}DoorLink`)}
                      </Link>
                    </div>
                  </div>
                  <div className={s.media}>
                    <Image
                      src={c.image ?? card.image}
                      alt=""
                      fill
                      sizes="(min-width: 64rem) 20rem, (min-width: 40rem) 34vw, 100vw"
                      className={s.photo}
                    />
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
