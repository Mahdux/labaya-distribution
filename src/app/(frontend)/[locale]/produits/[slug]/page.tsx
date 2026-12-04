import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CardGrid } from '@/components/catalog/CardGrid'
import { RecipeCard } from '@/components/catalog/RecipeCard'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleSlugParams } from '@/i18n/server'
import { getProductBySlug, getRecipesForProduct } from '@/lib/data'
import { absoluteUrl, asMedia, mediaUrl } from '@/lib/media'
import { jsonLd, pageMetadata } from '@/lib/seo'
import type { Category } from '@/payload-types'

export const revalidate = 3600

// Valeurs techniques (« -18 °C », « 12 mois ») : forcées en LTR si elles ne contiennent pas d'arabe.
const textDir = (value: unknown) => (/[\u0600-\u06FF]/.test(String(value)) ? 'rtl' : 'ltr')

// Aucune page générée au build (pas de base pendant le build Docker) : chaque page est
// rendue à sa première visite puis mise en cache (ISR), et rafraîchie par les hooks Payload.
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: LocaleSlugParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const product = await getProductBySlug(slug, locale)
  if (!product) return {}
  return pageMetadata({
    locale,
    path: `/produits/${slug}`,
    title: product.meta?.title || product.name,
    description: product.meta?.description || product.shortDescription,
    image: mediaUrl(product.meta?.image, 'hero') ?? mediaUrl(product.image, 'hero'),
  })
}

export default async function ProductPage({ params }: LocaleSlugParams) {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const product = await getProductBySlug(slug, locale)
  if (!product) notFound()

  const [t, recipes] = await Promise.all([getTranslations('products'), getRecipesForProduct(product.id, locale)])
  const heroSrc = mediaUrl(product.image, 'hero')
  const image = asMedia(product.image)
  const category = typeof product.category === 'object' ? (product.category as Category) : null
  const datasheetUrl = mediaUrl(product.datasheet)

  const specs = [
    [t('origin'), product.origin],
    [t('storage'), product.storage],
    [t('shelfLife'), product.shelfLife],
  ].filter(([, v]) => Boolean(v))

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.shortDescription,
          image: absoluteUrl(mediaUrl(product.image, 'hero')),
          category: category?.name,
          brand: { '@type': 'Brand', name: 'Labaya Distribution' },
        })}
      />

      <Container className="grid gap-10 py-10 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cream">
          {heroSrc ? (
            <Image
              src={heroSrc}
              alt={image?.alt ?? product.name}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>

        <div>
          {category ? (
            <Link href={`/categories/${category.slug}`} className="text-sm font-semibold text-gold">
              {category.name}
            </Link>
          ) : null}
          <h1 className="mt-1 text-3xl font-bold text-brand">{product.name}</h1>
          <p className="mt-4 text-lg text-ink/80">{product.shortDescription}</p>

          {product.packaging && product.packaging.length > 0 ? (
            <section className="mt-6">
              <h2 className="font-semibold">{t('packaging')}</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {product.packaging.map((p) => (
                  <li key={p.id} dir="auto" className="rounded border border-black/10 px-3 py-1 text-sm">
                    {p.label}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {specs.length > 0 ? (
            <section className="mt-6">
              <h2 className="font-semibold">{t('technicalSheet')}</h2>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
                {specs.map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="text-ink/60">{label}</dt>
                    <dd>
                      <bdi dir={textDir(value)}>{value}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={{ pathname: '/espace-pro/devis', query: { produit: product.slug } }}
              className="btn rounded bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-700"
            >
              {t('requestQuote')}
            </Link>
            {datasheetUrl ? (
              <a href={datasheetUrl} download className="rounded border border-brand px-5 py-3 font-semibold text-brand">
                {t('datasheet')}
              </a>
            ) : null}
          </div>
        </div>
      </Container>

      {product.description ? (
        <Container className="max-w-3xl pb-10">
          <RichText data={product.description} />
        </Container>
      ) : null}

      {recipes.length > 0 ? (
        <Container className="pb-10">
          <h2 className="mb-4 text-2xl font-bold text-brand">{t('relatedRecipes')}</h2>
          <CardGrid>
            {recipes.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </CardGrid>
        </Container>
      ) : null}
    </article>
  )
}
