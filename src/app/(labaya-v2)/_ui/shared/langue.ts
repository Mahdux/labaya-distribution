import { langue as segment } from 'next/root-params'
import { cache } from 'react'
import { lienSite } from '@/v2/adresses'
import type { Langue } from '@/v2/langue'
import { UI } from '@/v2/ui'

/**
 * Langue de la page affichée, lue dans son adresse, avec les textes de l'interface et les liens
 * dans cette langue. À appeler dans n'importe quel composant serveur.
 */
export const contexte = cache(async () => {
  const langue: Langue = (await segment()) === 'ar' ? 'ar' : 'fr'
  return { langue, ui: UI[langue], lien: (chemin: string) => lienSite(chemin, langue) }
})
