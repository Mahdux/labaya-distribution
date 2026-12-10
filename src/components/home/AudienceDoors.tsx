import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'

import s from './AudienceDoors.module.css'

type DoorId = 'pro' | 'home'

/** Contenu saisi dans le back-office (Page d'accueil › Professionnel / Particulier) ; champ vide = contenu d'origine. */
export type DoorsContent = Partial<
  Record<DoorId, { image?: string; title?: string; text?: string; cta?: string; link?: string }>
>

const DOORS = [
  { id: 'pro', image: '/home/audience-pro.webp', cta: '/espace-pro/devis', link: '/espace-pro/partenariat' },
  { id: 'home', image: '/home/audience-home.webp', cta: '/produits', link: '/recettes' },
] as const

/** Deux accès de l'accueil : professionnels et particuliers, chacun avec sa photo. */
export async function AudienceDoors({ content = {} }: { content?: DoorsContent }) {
  const t = await getTranslations('home')

  return (
    <section className="page-section bg-brand" aria-labelledby="home-doors">
      <div className="page-container">
        <h2 id="home-doors" className="sr-only">
          {t('doorsLabel')}
        </h2>
        <div className={s.grid}>
          {DOORS.map((d) => {
            const c = content[d.id] ?? {}
            return (
              <article key={d.id} className={`${s.card} ${s[d.id]}`} aria-labelledby={`door-${d.id}`}>
                <div className={s.copy}>
                  <h3 id={`door-${d.id}`} className="type-h3 text-brand">
                    {c.title ?? t(`${d.id}DoorTitle`)}
                  </h3>
                  <p className={`type-body ${s.text}`}>{c.text ?? t(`${d.id}DoorText`)}</p>
                  <div className={s.actions}>
                    <Link href={d.cta} className={`btn ${s.button}`}>
                      {c.cta ?? t(`${d.id}DoorCta`)}
                    </Link>
                    <Link href={d.link} className={s.link}>
                      {c.link ?? t(`${d.id}DoorLink`)}
                    </Link>
                  </div>
                </div>
                <div className={s.visual}>
                  <Image
                    src={c.image ?? d.image}
                    alt=""
                    fill
                    sizes="(min-width: 72rem) 22rem, (min-width: 48rem) 30vw, 100vw"
                    className={s.photo}
                  />
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
