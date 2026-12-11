import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

// En-têtes de sécurité de base. La Content-Security-Policy sera ajoutée
// au moment de la mise en production (Turnstile, Umami).
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  output: 'standalone', // image Docker légère
  poweredByHeader: false,
  experimental: {
    // Le navigateur gardait 5 min les pages déjà vues : une modification du back-office (ex. nom arabe
    // d'un produit) n'apparaissait pas sur les cartes tant que la page restait en mémoire. 30 s = minimum.
    staleTimes: { static: 30 },
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      // Photos par défaut de l'accueil (remplaçables dans le back-office).
      { pathname: '/home/**' },
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false })
