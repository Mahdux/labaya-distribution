import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import { preload } from 'react-dom'
import '../../_ui/styles/tokens.css'
import '../../_ui/styles/labaya.css'
import '../../_ui/styles/societe.css'
import '../../_ui/styles/catalogue.css'
import '../../_ui/styles/produit.css'
import '../../_ui/styles/particuliers.css'
import '../../_ui/styles/professionnels.css'
import '../../_ui/styles/recettes.css'
import '../../_ui/styles/contact.css'
import '../../_ui/styles/interactions.css'
import '../../_ui/styles/harmonie.css'
import '../../_ui/styles/sheet.css'
import '../../_ui/styles/menu.css'
import '../../_ui/styles/grille.css'
import '../../_ui/styles/arabe.css'
import { LANGUES, sens, type Langue } from '@/v2/langue'
import { V2_PUBLIQUE } from '../../_ui/shared/seo'
import { Behaviors } from '../../_ui/shared/Behaviors'
import { contexte } from '../../_ui/shared/langue'
import { textesInteractions } from '../../_ui/shared/textes'
export const metadata: Metadata = {
  // Aperçu caché de Google : se règle avec V2_PUBLIQUE, dans _ui/shared/seo.tsx.
  robots: { index: V2_PUBLIQUE, follow: V2_PUBLIQUE },
  icons: { icon: '/labaya-v2/assets/icone.svg' },
}
// Plein écran sous l'encoche (les fenêtres compensent avec env(safe-area-inset-*)),
// barre du navigateur aux couleurs de l'en-tête vert. Le zoom reste autorisé.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#113d32',
}
// Les deux langues sont préparées à la mise en ligne ; toute autre valeur donne la page 404.
export const generateStaticParams = () => LANGUES.map((langue) => ({ langue }))

// Polices visibles dès le premier écran : demandées avant la lecture du CSS.
const POLICES: Record<Langue, string[]> = {
  fr: ['outfit-v1', 'spectral-v1', 'spectral-italic-v1'],
  ar: ['cairo-arabe-v1', 'readex-arabe-v1', 'outfit-v1'],
}
export default async function PreviewLayout({ children }: { children: ReactNode }) {
  const { langue, ui } = await contexte()
  for (const p of POLICES[langue])
    preload(`/labaya-v2/polices/${p}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  return (
    <html lang={langue} dir={sens(langue)} className="labaya-v2-root">
      <body>
        {children}
        <Behaviors langue={langue} ui={textesInteractions(ui)} />
      </body>
    </html>
  )
}
