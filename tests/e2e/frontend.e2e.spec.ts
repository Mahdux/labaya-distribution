import { expect, test } from '@playwright/test'

import { ACCUEIL } from '../../src/v2/adresses'

const SITE = 'http://localhost:3000'

test.describe('Site public (V2)', () => {
  test('les adresses de la V1 mènent à la page V2 correspondante', async ({ page }) => {
    await page.goto(`${SITE}/`)
    await expect(page).toHaveURL(SITE + ACCUEIL)
    await page.goto(`${SITE}/ar/produits/fraises`)
    await expect(page).toHaveURL(`${SITE}${ACCUEIL}/produits/fraises-surgelees`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  })

  test('une URL inconnue renvoie une 404', async ({ page }) => {
    const res = await page.goto(`${SITE}${ACCUEIL}/nexiste-pas`)
    expect(res?.status()).toBe(404)
  })
})
