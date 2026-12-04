import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

// Redirige `/` vers `/fr` (ou `/ar` selon le navigateur) et gère le cookie de langue.
export default createMiddleware(routing)

export const config = {
  // Exclut le back-office, l'API Payload, les endpoints de formulaires,
  // les fichiers internes de Next.js et tout fichier avec extension (logo, sitemap.xml…).
  matcher: ['/((?!admin|api|forms|_next|_vercel|.*\\..*).*)'],
}
