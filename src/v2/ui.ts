import ar from '../messages/ar.json'
import fr from '../messages/fr.json'
import { compter, type Langue } from './langue'

/*
 * Textes fixes de l'interface V2 (boutons, champs, messages), rubrique « v2 » de src/messages/*.json.
 * Les textes modifiables dans le back-office sont dans src/v2/pages.
 * Fichier du serveur : un composant du navigateur reçoit en propriété la rubrique dont il a besoin.
 */
export type Ui = typeof fr.v2
export const UI: Record<Langue, Ui> = { fr: fr.v2, ar: ar.v2 }

export const enMinutes = (n: number, langue: Langue) => compter(langue, UI[langue].unites.minutes, n)
export const enPersonnes = (n: number, langue: Langue) => compter(langue, UI[langue].unites.personnes, n)
