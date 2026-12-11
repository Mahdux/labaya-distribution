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
import type { Brand, Category } from '@/payload-types'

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
  const brand = product.brand && typeof product.brand === 'object' ? (product.brand as Brand) : null
  const [t, tNav, recipes, similar] = await Promise.all([
    getTranslations('products'),
    getTranslations('nav'),
    getRecipesForProduct(product.id, locale),
    category ? getSimilarProducts(category.id, product.id, locale) : Promise.resolve([]),
  ])
  const datasheetUrl = mediaUrl(product.datasheet)

  // Image principale puis galerie ; images absentes (supprimées) et doublons ignorés.
  const gallery: GalleryImage[] = []
  // Galerie choisie au back-office (3) ; vide : la photo de la carte (2).
  const galleryImages = (product.gallery ?? []).map((g) => g.image)
  for (const value of galleryImages.length > 0 ? galleryImages : [product.image]) {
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

  // « Tout savoir » : seules les rubriques remplies dans l'admin sont affichées.
  const nutrition = (product.nutrition ?? []).filter((n) => n.nutrient && n.value)
  const knowItems = [
    { id: 'ingredients', title: t('ingredients'), text: product.ingredients },
    { id: 'nutrition', title: t('nutrition'), text: null, rows: nutrition },
    { id: 'provenance', title: t('provenance'), text: product.provenance },
    { id: 'cooking', title: t('cooking'), text: product.cooking },
    { id: 'storage-tips', title: t('storageTips'), text: product.storageTips },
  ].filter((item) => item.text?.trim() || (item.rows && item.rows.length > 0))
  const crumbLink =
    'inline-flex min-h-11 items-center transition-colors duration-150 hover:text-gold-700 active:text-gold-700'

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
          brand: { '@type': 'Brand', name: brand?.name ?? 'Labaya Distribution' },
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
          {category ? (
            <Link
              href={`/categories/${category.slug}`}
              className="-mb-0.5 -mt-2.5 inline-flex min-h-11 items-center text-sm font-semibold text-gold-700 transition-colors duration-150 hover:text-brand active:text-brand"
            >
              {category.name}
            </Link>
          ) : null}
          <h1 className="type-h2 section-title text-brand">
            {product.name}
          </h1>
          {brand ? (
            <p className="mt-2 text-sm text-ink/70">
              {t('brand')}{' '}
              <bdi dir={textDir(brand.name)} className="font-semibold text-ink">{brand.name}</bdi>
            </p>
          ) : null}
          <p className="section-intro">{product.shortDescription}</p>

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
                      className="flex justify-between gap-6 border-b border-black/10 py-3"
                    >
                      <dt className="hyphens-auto text-ink/70 wrap-break-word">{label}</dt>
                      <dd className="text-end font-semibold">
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

      {knowItems.length > 0 ? (
        <section aria-labelledby="know" className="border-y border-black/10 bg-cream">
          <Container className="grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <h2
              id="know"
              className="text-balance text-2xl font-bold leading-tight text-brand md:text-3xl lg:sticky lg:top-[97px] lg:self-start ltr:tracking-[-0.01em]"
            >
              {t('knowTitle')}
            </h2>
            <div className="border-t border-black/15">
              {knowItems.map((item) => (
                <details key={item.id} className="faq group border-b border-black/15">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-brand transition-[color,opacity] duration-150 hover:text-gold-700 active:opacity-70 [&::-webkit-details-marker]:hidden">
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="faq-chevron size-5 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="pb-6 leading-relaxed text-ink/80">
                    {item.rows ? (
                      <>
                        <p className="text-sm text-ink/70">{t('nutritionPer')}</p>
                        <dl className="mt-2">
                          {item.rows.map((row) => (
                            <div
                              key={row.id ?? row.nutrient}
                              className="flex justify-between gap-6 border-b border-black/10 py-2 last:border-b-0"
                            >
                              <dt>
                                <bdi dir={textDir(row.nutrient)}>{row.nutrient}</bdi>
                              </dt>
                              <dd className="text-end font-semibold tabular-nums text-ink">
                                <bdi dir={textDir(row.value)}>{keepUnits(row.value)}</bdi>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </>
                    ) : (
                      <p dir={textDir(item.text)} className="max-w-prose whitespace-pre-line">
                        {item.text}
                      </p>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {recipes.length > 0 || similar.length > 0 ? (
        <div className={knowItems.length > 0 ? undefined : 'border-t border-black/10'}>
          <Container
            className={`grid gap-12 py-12 ${recipes.length > 0 && similar.length > 0 ? 'lg:grid-cols-2' : ''}`}
          >
            {recipes.length > 0 ? (
              <section aria-labelledby="recipes">
                <h2 id="recipes" className="type-h2 section-title mb-(--space-head) text-brand">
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
                <h2 id="similar" className="type-h2 section-title mb-(--space-head) text-brand">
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
