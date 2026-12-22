import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

import { redirectionsLangue, redirectionsProduits, reecrituresLangue } from './src/v2/adresses'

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
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      // Photos par défaut de l'accueil (remplaçables dans le back-office).
      { pathname: '/home/**' },
      // Visuels « Arc » du hero (fruits, légumes, frites).
      { pathname: '/images/hero/**' },
    ],
  },
  async redirects() {
    return [...redirectionsLangue(), ...redirectionsProduits()]
  },
  async rewrites() {
    // Avant la recherche des pages : sinon « produits » serait pris pour une langue.
    return { beforeFiles: reecrituresLangue(), afterFiles: [], fallback: [] }
  },
  async headers() {
    const cache = (source: string, value: string) => ({
      source,
      headers: [{ key: 'Cache-Control', value }],
    })
    return [
      { source: '/:path*', headers: securityHeaders },
      // Images et polices de la V2 gardées par le navigateur. Pour remplacer un fichier,
      // lui donner un NOUVEAU nom : sinon les visiteurs gardent l'ancien jusqu'à 30 jours.
      // Pas en développement, pour voir tout de suite chaque changement.
      ...(process.env.NODE_ENV === 'production'
        ? [
            cache('/labaya-v2/:path*', 'public, max-age=2592000'),
            cache('/labaya-hero/:path*', 'public, max-age=2592000'),
            cache('/labaya-v2/polices/:path*', 'public, max-age=31536000, immutable'),
          ]
        : []),
    ]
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
