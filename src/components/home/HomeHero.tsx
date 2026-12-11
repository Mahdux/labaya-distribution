import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'

import s from './HomeHero.module.css'

type HomeHeroProps = {
  title: string
  intro: string
  cta: string
}

export function HomeHero({ title, intro, cta }: HomeHeroProps) {
  return (
    <section className={`${s.hero} bg-brand text-white`} aria-labelledby="home-title">
      <Container>
        <h1 id="home-title" className={`type-h1 max-w-4xl ${s.title}`}>
          {title}
        </h1>
        <p className="type-body mt-(--space-title-text) max-w-[65ch] text-white/85">{intro}</p>
        <Link
          href="/produits"
          className="btn mt-(--space-text-action) inline-flex min-h-12 max-w-full items-center rounded-md bg-gold px-6 py-2 text-center font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
        >
          {cta}
        </Link>
      </Container>
    </section>
  )
}
