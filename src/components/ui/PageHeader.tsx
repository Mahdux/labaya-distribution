import type { ReactNode } from 'react'

import { Container } from './Container'

export function PageHeader({ title, intro, children }: { title: string; intro?: string | null; children?: ReactNode }) {
  return (
    <header className="border-b border-black/5 bg-cream py-10">
      <Container>
        <h1 className="text-3xl font-bold text-brand">{title}</h1>
        {intro ? <p className="mt-3 max-w-2xl text-lg text-ink/80">{intro}</p> : null}
        {children}
      </Container>
    </header>
  )
}
