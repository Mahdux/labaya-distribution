import { expect, test } from '@playwright/test'

test.describe('Site public', () => {
  test('redirige / vers /fr', async ({ page }) => {
    await page.goto('http://localhost:3000/')
    await expect(page).toHaveURL(/\/fr$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  })

  test('la version arabe est en RTL', async ({ page }) => {
    await page.goto('http://localhost:3000/ar')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  })

  test('le sélecteur de langue garde la page courante', async ({ page }) => {
    await page.goto('http://localhost:3000/fr/recettes')
    await page.getByRole('link', { name: 'Lire le site en arabe' }).click()
    await expect(page).toHaveURL(/\/ar\/recettes$/)
  })

  test('une URL inconnue renvoie une 404 traduite', async ({ page }) => {
    const res = await page.goto('http://localhost:3000/fr/nexiste-pas')
    expect(res?.status()).toBe(404)
    await expect(page.locator('h1')).toHaveText('Page introuvable')
  })
})
