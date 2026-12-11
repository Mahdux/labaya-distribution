import type { ReactNode } from 'react'

import { Container } from './Container'

export function PageHeader({ title, intro, children }: { title: string; intro?: string | null; children?: ReactNode }) {
  return (
    <header className="border-b border-black/5 py-10">
      <Container>
        <div className="section-head">
          <h1 className="type-h2 section-title text-brand">{title}</h1>
        {intro ? <p className="section-intro">{intro}</p> : null}
        </div>
        {children}
      </Container>
    </header>
  )
}
