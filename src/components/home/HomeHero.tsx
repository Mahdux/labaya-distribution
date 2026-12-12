import type { ReactNode } from 'react'
import Image from 'next/image'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'

import s from './HomeHero.module.css'

type HomeHeroProps = {
  title: ReactNode
  intro: string
  cta: string
}

export function HomeHero({ title, intro, cta }: HomeHeroProps) {
  return (
    <section className={`${s.hero} bg-brand text-white`} aria-labelledby="home-title">
      <Container>
        <div className={s.copy}>
          <h1 id="home-title" className={`type-h1 ${s.title}`}>
            {title}
          </h1>
          <p className="type-body mt-(--space-title-text) max-w-[65ch] text-white/85 lg:whitespace-pre-line">{intro}</p>
          <Link
            href="/produits"
            className="btn mt-(--space-text-action) inline-flex min-h-12 max-w-full items-center rounded-md bg-gold px-6 py-2 text-center font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
          >
            {cta}
          </Link>
        </div>
        {/* Visuel décoratif : sous le bouton sur mobile, dans la zone droite (gauche en arabe) sur ordinateur. */}
        <div className={s.visual}>
          <Image
            src="/images/hero/bol-legumes.webp"
            alt=""
            width={961}
            height={887}
            priority
            fetchPriority="high"
            sizes="(min-width: 64rem) 46vw, min(92vw, 34rem)"
            className="block h-auto w-full"
          />
        </div>
      </Container>
    </section>
  )
}
