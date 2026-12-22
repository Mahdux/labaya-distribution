import { resendAdapter } from '@payloadcms/email-resend'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Brands } from './collections/Brands'
import { withArabicEverywhere } from './fields/arabic'
import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { ContactMessages } from './collections/ContactMessages'
import { NewsletterSubscribers } from './collections/NewsletterSubscribers'
import { PartnershipRequests } from './collections/PartnershipRequests'
import { Products } from './collections/Products'
import { QuoteRequests } from './collections/QuoteRequests'
import { Recipes } from './collections/Recipes'
import { Regions } from './collections/Regions'
import { Stores } from './collections/Stores'
import { Users } from './collections/Users'
import { HomePage } from './globals/HomePage'
import { SiteSettings } from './globals/SiteSettings'
import { globalDePage } from './v2/champs'
import { pages } from './v2/pages'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const emailAdapter = process.env.RESEND_API_KEY
  ? resendAdapter({
      apiKey: process.env.RESEND_API_KEY,
      defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'no-reply@example.com',
      defaultFromName: process.env.EMAIL_FROM_NAME || 'Labaya Distribution',
    })
  : undefined // sans clé Resend, Payload affiche les emails dans la console (dev)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  admin: {
    user: Users.slug,
    // Avatar intégré : pas d'appel à Gravatar (image cassée hors ligne, et vie privée).
    avatar: 'default',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — Labaya Distribution',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/brand/labaya-icon.svg' }],
    },
    // Identité Labaya (styles dans src/app/(payload)/custom.scss).
    components: {
      graphics: {
        Logo: '/components/admin/Logo#Logo',
        Icon: '/components/admin/Icon#Icon',
      },
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
      // Menu latéral Labaya (remplace celui de Payload).
      Nav: '/components/admin/nav/LabayaNav#LabayaNav',
      views: {
        statistiques: {
          Component: '/components/admin/stats/StatsView#StatsView',
          path: '/statistiques',
          meta: { title: 'Statistiques' },
        },
      },
    },
  },
  // Interface du back-office en français uniquement.
  // (Le contenu, lui, reste saisi en français ET en arabe : voir `localization`.)
  i18n: {
    supportedLanguages: { fr },
    fallbackLanguage: 'fr',
  },
  localization: {
    locales: [
      { label: 'Français', code: 'fr' },
      { label: 'العربية', code: 'ar', rtl: true },
    ],
    defaultLocale: 'fr',
    fallback: true,
    // Le français et l'arabe sont déjà côte à côte à l'écran : un sélecteur de langue ferait perdre des textes.
    filterAvailableLocales: ({ locales }) => locales.filter((l) => l.code === 'fr'),
  },
  collections: [Products, Categories, Brands, Recipes, Stores, Regions, QuoteRequests, PartnershipRequests, ContactMessages, NewsletterSubscribers, Media, Users],
  // Pages du site V2 : chaque champ est déclaré dans src/v2/pages, avec son texte d'origine.
  globals: [...Object.values(pages).map((p) => globalDePage(p)), HomePage, SiteSettings],
  editor: lexicalEditor(),
  email: emailAdapter,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
    // Le site ne modifie jamais le schéma lui-même : la mise à jour automatique de Payload recrée
    // parfois deux fois le même index (« products_slug_idx already exists ») et casse la page.
    // C'est `pnpm db:sync` qui s'en charge (lancé automatiquement avant `pnpm dev`).
    push: false,
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['products', 'recipes'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.name || doc?.title || ''} — Labaya Distribution`,
      generateDescription: ({ doc }) => doc?.shortDescription || '',
    }),
    // RÈGLE : tout texte français a son champ arabe, sur le même écran (voir src/fields/arabic.ts).
    // Toujours en dernier : s'applique aussi aux champs des plugins et à tout champ ajouté plus tard.
    withArabicEverywhere,
  ],
})
