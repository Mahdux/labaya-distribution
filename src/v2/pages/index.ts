import { accueil } from './accueil'
import { contact } from './contact'
import { ficheProduit } from './ficheProduit'
import { introuvable } from './introuvable'
import { particuliers } from './particuliers'
import { produits } from './produits'
import { professionnels } from './professionnels'
import { recettes } from './recettes'
import { societe } from './societe'

/** Toutes les pages du site V2 modifiables dans le back-office, dans l'ordre du menu. */
export const pages = { accueil, societe, produits, ficheProduit, recettes, professionnels, particuliers, contact, introuvable }
