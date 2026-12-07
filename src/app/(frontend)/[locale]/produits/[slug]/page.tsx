import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { RecipeCard } from '@/components/catalog/RecipeCard'
import { ProductGallery, type GalleryImage } from '@/components/product/ProductGallery'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleSlugParams } from '@/i18n/server'
import { getProductBySlug, getRecipesForProduct, getSimilarProducts } from '@/lib/data'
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

  const category = typeof product.category === 'object' ? (product.category as Category) : null
  const [t, tNav, recipes, similar] = await Promise.all([
    getTranslations('products'),
    getTranslations('nav'),
    getRecipesForProduct(product.id, locale),
    category ? getSimilarProducts(category.id, product.id, locale) : Promise.resolve([]),
  ])
  const datasheetUrl = mediaUrl(product.datasheet)

  // Image principale puis galerie ; images absentes (supprimées) et doublons ignorés.
  const gallery: GalleryImage[] = []
  for (const value of [product.image, ...(product.gallery ?? []).map((g) => g.image)]) {
    const media = asMedia(value)
    const src = mediaUrl(value, 'hero')
    if (media && src && !gallery.some((g) => g.src === src)) {
      gallery.push({ src, thumb: mediaUrl(value, 'thumbnail') ?? src, alt: media.alt ?? product.name })
    }
  }

  const packaging = [...new Set((product.packaging ?? []).map((p) => p.label).filter(Boolean))]
  const specs = [
    [t('origin'), product.origin],
    [t('storage'), product.storage],
    [t('shelfLife'), product.shelfLife],
  ].filter(([, v]) => Boolean(v))
  const hasSheet = specs.length > 0 || packaging.length > 0 || Boolean(datasheetUrl)

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.shortDescription,
          image: gallery.map((g) => absoluteUrl(g.src)),
          category: category?.name,
          brand: { '@type': 'Brand', name: 'Labaya Distribution' },
        })}
      />

      <Container className="pt-6">
        <nav aria-label={t('breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-ink/70">
            <li>
              <Link href="/produits" className="underline-offset-4 hover:text-brand hover:underline">
                {tNav('products')}
              </Link>
            </li>
            {category ? (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="underline-offset-4 hover:text-brand hover:underline"
                  >
                    {category.name}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-ink">
              {product.name}
            </li>
          </ol>
        </nav>
      </Container>

      <Container className="grid gap-10 py-8 md:grid-cols-2 md:gap-12">
        <ProductGallery images={gallery} thumbLabel={t('viewImage')} />

        <div>
          <h1 className="text-balance text-3xl font-bold leading-tight text-brand md:text-4xl">{product.name}</h1>
          <p className="mt-4 max-w-prose text-lg text-ink/80">{product.shortDescription}</p>

          {packaging.length > 0 ? (
            <section aria-labelledby="packaging" className="mt-6">
              <h2 id="packaging" className="text-sm font-semibold text-ink/70">
                {t('packaging')}
              </h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {packaging.map((label) => (
                  <li key={label} dir="auto" className="rounded border border-brand/20 bg-white px-3 py-1.5 text-sm text-brand">
                    {label}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="mt-8 divide-y divide-black/10 rounded-lg border border-black/10">
            <section aria-labelledby="for-pro" className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="for-pro" className="font-bold text-brand">
                  {t('proTitle')}
                </h2>
                <p className="mt-1 text-sm text-ink/70">{t('proText')}</p>
              </div>
              <Link
                href={{ pathname: '/espace-pro/devis', query: { produit: product.slug } }}
                className="btn inline-flex min-h-12 shrink-0 items-center justify-center rounded bg-brand px-5 font-semibold text-white hover:bg-brand-700"
              >
                {t('requestQuote')}
              </Link>
            </section>
            <section
              aria-labelledby="for-consumer"
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 id="for-consumer" className="font-bold text-brand">
                  {t('consumerTitle')}
                </h2>
                <p className="mt-1 text-sm text-ink/70">{t('consumerText')}</p>
              </div>
              <Link
                href="/contact"
                className="btn inline-flex min-h-12 shrink-0 items-center justify-center rounded border border-brand px-5 font-semibold text-brand hover:bg-brand/5"
              >
                {t('contactUs')}
              </Link>
            </section>
          </div>
        </div>
      </Container>

      {product.description || hasSheet ? (
        <div className="border-y border-black/5 bg-cream">
          <Container
            className={`grid gap-10 py-12 ${product.description && hasSheet ? 'md:grid-cols-[3fr_2fr] md:gap-16' : ''}`}
          >
            {product.description ? (
              <section aria-labelledby="description">
                <h2 id="description" className="text-2xl font-bold text-brand">
                  {t('description')}
                </h2>
                <div className="mt-4 max-w-prose leading-relaxed text-ink/85 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:ps-5 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:ps-5">
                  <RichText data={product.description} />
                </div>
              </section>
            ) : null}

            {hasSheet ? (
              <section aria-labelledby="sheet" className="max-w-xl">
                <h2 id="sheet" className="text-2xl font-bold text-brand">
                  {t('technicalSheet')}
                </h2>
                <dl className="mt-4 rounded-lg border border-black/10 bg-white">
                  {specs.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-6 border-b border-black/10 px-4 py-3 last:border-b-0">
                      <dt className="text-ink/70">{label}</dt>
                      <dd className="text-end font-semibold">
                        <bdi dir={textDir(value)}>{value}</bdi>
                      </dd>
                    </div>
                  ))}
                  {packaging.length > 0 ? (
                    <div className="flex justify-between gap-6 px-4 py-3">
                      <dt className="text-ink/70">{t('packaging')}</dt>
                      <dd className="text-end font-semibold">
                        <bdi dir="auto">{packaging.join(' · ')}</bdi>
                      </dd>
                    </div>
                  ) : null}
                </dl>
                {datasheetUrl ? (
                  <a
                    href={datasheetUrl}
                    download
                    className="btn mt-4 inline-flex min-h-12 items-center gap-2 rounded border border-brand bg-white px-5 font-semibold text-brand hover:bg-brand/5"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
                    </svg>
                    {t('datasheet')}
                  </a>
                ) : null}
              </section>
            ) : null}
          </Container>
        </div>
      ) : null}

      {recipes.length > 0 ? (
        <Container className="py-12">
          <h2 className="mb-6 text-2xl font-bold text-brand">{t('relatedRecipes')}</h2>
          <CardGrid>
            {recipes.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </CardGrid>
        </Container>
      ) : null}

      {similar.length > 0 ? (
        <Container className={recipes.length > 0 ? 'pb-16' : 'py-12 pb-16'}>
          <h2 className="mb-6 text-2xl font-bold text-brand">{t('similar')}</h2>
          <CardGrid>
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </CardGrid>
        </Container>
      ) : null}
    </article>
  )
}
