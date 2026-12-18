import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import './_ui/styles/tokens.css'
import './_ui/styles/labaya.css'
import './_ui/styles/societe.css'
import './_ui/styles/catalogue.css'
import './_ui/styles/produit.css'
import './_ui/styles/particuliers.css'
import './_ui/styles/professionnels.css'
import './_ui/styles/recettes.css'
import './_ui/styles/interactions.css'
import './_ui/styles/harmonie.css'
import { Behaviors } from './_ui/shared/Behaviors'
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  icons: { icon: '/labaya-v2/assets/icone.svg' },
}
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="labaya-v2-root">
      <body>
        {children}
        <Behaviors />
      </body>
    </html>
  )
}
