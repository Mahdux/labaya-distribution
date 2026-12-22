import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'

import { routing } from './i18n/routing'
import { adresseV2, V1_DEBRANCHEE } from './v2/adresses'

const v1 = createMiddleware(routing)

/**
 * V1 débranchée : `/`, `/fr/…` et `/ar/…` mènent à la page V2 correspondante (src/v2/adresses.ts).
 * Redirection temporaire (307) : la V1 peut être rebranchée sans que les navigateurs s'en souviennent.
 * Sinon, `/` mène à `/fr` ou `/ar` selon le navigateur, avec le cookie de langue.
 */
export default function proxy(request: NextRequest) {
  const cible = V1_DEBRANCHEE ? adresseV2(request.nextUrl.pathname) : null
  if (!cible) return v1(request)
  const url = new URL(cible, request.nextUrl)
  request.nextUrl.searchParams.forEach((valeur, nom) => {
    if (!url.searchParams.has(nom)) url.searchParams.set(nom, valeur)
  })
  return NextResponse.redirect(url, 307)
}

export const config = {
  // Exclut le back-office, l'API Payload, les endpoints de formulaires,
  // les fichiers internes de Next.js et tout fichier avec extension (logo, sitemap.xml…).
  matcher: ['/((?!admin|api|forms|_next|_vercel|.*\\..*).*)'],
}
