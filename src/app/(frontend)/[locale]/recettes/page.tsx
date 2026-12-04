import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { CardGrid } from '@/components/catalog/CardGrid'
import { RecipeCard } from '@/components/catalog/RecipeCard'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getRecipes } from '@/lib/data'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'recipes' })
  return pageMetadata({ locale, path: '/recettes', title: t('title'), description: t('intro') })
}

export default async function RecipesPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, recipes] = await Promise.all([getTranslations('recipes'), getRecipes(locale)])

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-10">
        {recipes.length === 0 ? (
          <p>{t('empty')}</p>
        ) : (
          <CardGrid>
            {recipes.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </CardGrid>
        )}
      </Container>
    </>
  )
}
