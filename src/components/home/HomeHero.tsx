import type { ReactNode } from 'react'

import { SocialIconLinks } from '@/components/layout/social'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'

import { HeroBowls } from './HeroBowls'
import { HeroScenes } from './labaya-scenes/HeroScenes'
import s from './HomeHero.module.css'

/** Accueil 2 : les deux bols seulement ; Accueil 3 : cuisine de Mamie et chef. */
const BOWL_SCENES: ('legumes' | 'fruits' | 'frites')[] = ['legumes', 'fruits', 'frites']
const KITCHEN_SCENES: ('mamie' | 'chef' | 'restaurateur')[] = ['mamie', 'chef', 'restaurateur']

type HomeHeroProps = {
  /** Proposition d'accueil (1 : actuelle, 2 : les bols, 3 : cuisines). */
  variant?: 1 | 2 | 3
  title: ReactNode
  intro: string
  cta: string
  /** Libellés du bouton pause / reprise du visuel (FR ou AR). */
  motion: { pause: string; play: string }
  /** Accueils 2 et 3 : réseaux du back-office, en bas du hero sur ordinateur (dans le menu et le pied de page sinon). */
  social?: { links: [string, string][]; label: string; newTab: string }
}

export function HomeHero({ variant = 1, title, intro, cta, motion, social }: HomeHeroProps) {
  return (
    <section className={`${s.hero} bg-brand text-white`} aria-labelledby="home-title" data-variant={variant}>
      <Container>
        <div className={s.copy}>
          <h1 id="home-title" className={`type-h1 ${s.title}`}>
            {title}
          </h1>
          <p className={`mt-(--space-title-text) max-w-[36rem] text-pretty text-white/85 lg:whitespace-pre-line ${s.intro}`}>{intro}</p>
          <Link
            href="/produits"
            className="btn group mt-(--space-text-action) inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-md bg-gold px-6 py-2 text-center font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
          >
            {cta}
            <svg aria-hidden="true" viewBox="0 0 20 20" className={`size-5 shrink-0 ${s.arrow}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </Link>
          {variant !== 1 && social && social.links.length > 0 ? (
            <div className={s.social}>
              <p id="hero-follow" className="text-[13px] font-medium text-white/85 rtl:text-sm">{social.label}</p>
              <span aria-hidden="true" className="h-px w-6 bg-gold" />
              <SocialIconLinks links={social.links} newTab={social.newTab} className="-ms-2" labelledBy="hero-follow" />
            </div>
          ) : null}
        </div>
        {/* Visuel décoratif : sous le bouton sur mobile, dans la zone droite (gauche en arabe) sur ordinateur. */}
        <div className={s.visual}>
          {variant === 1 ? (
            <HeroBowls labels={motion} />
          ) : (
            <HeroScenes labels={motion} only={variant === 2 ? BOWL_SCENES : KITCHEN_SCENES} />
          )}
        </div>
      </Container>
    </section>
  )
}
