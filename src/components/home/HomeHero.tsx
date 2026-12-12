import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'

import { HeroBowls } from './HeroBowls'
import { HeroScenes } from './labaya-scenes/HeroScenes'
import type { SceneLabels } from './labaya-scenes/HeroScenes'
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
  /** Textes du carrousel (Accueil 2 et 3), depuis fr.json / ar.json. */
  scenes: Omit<SceneLabels, 'pause' | 'play'>
}

export function HomeHero({ variant = 1, title, intro, cta, motion, scenes }: HomeHeroProps) {
  return (
    <section className={`${s.hero} bg-brand text-white`} aria-labelledby="home-title" data-variant={variant}>
      <Container>
        <div className={s.copy}>
          <h1 id="home-title" className={`type-h1 ${s.title}`}>
            {title}
          </h1>
          <p className="type-body mt-(--space-title-text) max-w-[36rem] text-pretty text-white/85 lg:whitespace-pre-line">{intro}</p>
          <Link
            href="/produits"
            className="btn mt-(--space-text-action) inline-flex min-h-12 max-w-full items-center rounded-md bg-gold px-6 py-2 text-center font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
          >
            {cta}
          </Link>
        </div>
        {/* Visuel décoratif : sous le bouton sur mobile, dans la zone droite (gauche en arabe) sur ordinateur. */}
        <div className={s.visual}>
          {variant === 1 ? (
            <HeroBowls labels={motion} />
          ) : (
            <HeroScenes labels={{ ...motion, ...scenes }} only={variant === 2 ? BOWL_SCENES : KITCHEN_SCENES} />
          )}
        </div>
      </Container>
    </section>
  )
}
