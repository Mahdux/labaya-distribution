import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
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
// « 10 kg », « 24 mois » : le nombre ne se sépare jamais de son unité en fin de ligne.
const keepUnits = (value: unknown) => String(value).replace(/(\d) (?=\S)/g, '$1\u00a0')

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
      gallery.push({
        src,
        thumb: mediaUrl(value, 'thumbnail') ?? src,
        alt: media.alt ?? product.name,
        label: '',
      })
    }
  }
  for (const [i, g] of gallery.entries())
    g.label = t('viewImage', { n: i + 1, total: gallery.length })

  const packaging = [...new Set((product.packaging ?? []).map((p) => p.label).filter(Boolean))]
  const specs = [
    [t('origin'), product.origin],
    [t('storage'), product.storage],
    [t('shelfLife'), product.shelfLife],
  ].filter(([, v]) => Boolean(v))
  if (packaging.length > 0) specs.push([t('packaging'), packaging.join(' · ')])
  const hasSheet = specs.length > 0 || Boolean(datasheetUrl)
  const crumbLink =
    'inline-flex min-h-11 items-center underline decoration-ink/30 underline-offset-4 transition-colors duration-150 hover:text-brand hover:decoration-brand'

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

      <Container className="pt-4">
        <nav aria-label={t('breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-ink/70">
            <li>
              <Link href="/produits" className={crumbLink}>
                {tNav('products')}
              </Link>
            </li>
            {category ? (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`/categories/${category.slug}`} className={crumbLink}>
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

      <Container className="grid gap-10 pb-12 pt-4 md:grid-cols-2 md:gap-12">
        {/* Fixe au défilement seulement si l'écran est assez haut pour montrer galerie et miniatures ;
            décalage = en-tête (64 px + 1 px de trait) + 16 px. */}
        <div className="md:self-start [@media(min-width:768px)_and_(min-height:640px)]:sticky [@media(min-width:768px)_and_(min-height:640px)]:top-[81px]">
          <ProductGallery images={gallery} />
        </div>

        <div>
          <h1 className="text-balance text-3xl font-bold leading-[1.1] text-brand md:text-4xl ltr:tracking-[-0.01em] rtl:leading-tight">
            {product.name}
          </h1>
          <p className="mt-4 max-w-prose text-lg text-ink/80">{product.shortDescription}</p>

          {hasSheet ? (
            <section aria-labelledby="sheet" className="mt-8">
              <h2 id="sheet" className="text-lg font-bold text-brand">
                {t('technicalSheet')}
              </h2>
              {specs.length > 0 ? (
                <dl className="mt-3 border-t border-black/10">
                  {specs.map(([label, value]) => (
                    <div
                      key={label}
                      className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-6 border-b border-black/10 py-3"
                    >
                      <dt className="hyphens-auto text-ink/70 wrap-break-word">{label}</dt>
                      <dd className="font-semibold">
                        <bdi dir={textDir(value)}>{keepUnits(value)}</bdi>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {datasheetUrl ? (
                <a
                  href={datasheetUrl}
                  download
                  className="btn mt-4 inline-flex min-h-12 items-center gap-2 rounded border border-brand px-5 font-semibold text-brand hover:bg-brand/5"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
                  </svg>
                  {t('datasheet')}
                </a>
              ) : null}
            </section>
          ) : null}

          <div className="@container mt-8 divide-y divide-black/10 rounded-lg border border-black/10">
            <section
              aria-labelledby="for-pro"
              className="flex flex-col gap-4 p-5 @md:flex-row @md:items-center @md:justify-between"
            >
              <div>
                <h2 id="for-pro" className="font-bold text-brand">
                  {t('proTitle')}
                </h2>
                <p className="mt-1 text-sm leading-6 text-ink/70">{t('proText')}</p>
              </div>
              <Link
                href={{ pathname: '/espace-pro/devis', query: { produit: product.slug } }}
                className="btn inline-flex min-h-12 shrink-0 items-center justify-center rounded border border-transparent bg-brand px-5 font-semibold text-white hover:bg-brand-700"
              >
                {t('requestQuote')}
              </Link>
            </section>
            <section
              aria-labelledby="for-consumer"
              className="flex flex-col gap-4 p-5 @md:flex-row @md:items-center @md:justify-between"
            >
              <div>
                <h2 id="for-consumer" className="font-bold text-brand">
                  {t('consumerTitle')}
                </h2>
                <p className="mt-1 text-sm leading-6 text-ink/70">{t('consumerText')}</p>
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

      {product.description ? (
        <div className="border-y border-black/10 bg-cream">
          <Container className="py-12">
            <section aria-labelledby="description">
              <h2 id="description" className="text-2xl font-bold text-brand">
                {t('description')}
              </h2>
              <div className="mt-4 max-w-prose leading-relaxed text-ink/85 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:ps-5 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:ps-5">
                <RichText data={product.description} />
              </div>
            </section>
          </Container>
        </div>
      ) : null}

      {recipes.length > 0 || similar.length > 0 ? (
        <div className={product.description ? undefined : 'border-t border-black/10'}>
          <Container
            className={`grid gap-12 py-12 ${recipes.length > 0 && similar.length > 0 ? 'lg:grid-cols-2' : ''}`}
          >
            {recipes.length > 0 ? (
              <section aria-labelledby="recipes">
                <h2 id="recipes" className="mb-6 text-2xl font-bold text-brand">
                  {t('relatedRecipes')}
                </h2>
                <Cards wide={similar.length === 0}>
                  {recipes.map((r) => (
                    <RecipeCard key={r.id} recipe={r} />
                  ))}
                </Cards>
              </section>
            ) : null}
            {similar.length > 0 ? (
              <section aria-labelledby="similar">
                <h2 id="similar" className="mb-6 text-2xl font-bold text-brand">
                  {t('similar')}
                </h2>
                <Cards wide={recipes.length === 0}>
                  {similar.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </Cards>
              </section>
            ) : null}
          </Container>
        </div>
      ) : null}
    </article>
  )
}

/** Grille de cartes : pleine largeur (3 colonnes) quand la section est seule, sinon 2 colonnes. */
function Cards({ wide, children }: { wide: boolean; children: ReactNode }) {
  return wide ? (
    <CardGrid>{children}</CardGrid>
  ) : (
    <div className="grid gap-6 sm:grid-cols-2">{children}</div>
  )
}
