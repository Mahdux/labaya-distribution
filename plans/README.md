# Plans d'amélioration des animations

Rédigés par la skill `improve-animations` (grille d'Emil Kowalski) à partir de l'audit
du 4 décembre 2026, commit `9be1c64`. Chaque plan est autonome : un agent sans contexte
peut l'exécuter tel quel.

| # | Titre | Gravité | Statut |
|---|---|---|---|
| 001 | [Défilement après envoi de formulaire : respecter « réduire les animations »](001-scroll-formulaire-mouvement-reduit.md) | MEDIUM | TODO |
| 002 | [« Réduire les animations » : retirer le mouvement, pas tout](002-mouvement-reduit-sans-tout-couper.md) | MEDIUM | TODO |
| 003 | [Jetons de mouvement communs pour le site public](003-jetons-de-mouvement-site-public.md) | MEDIUM | TODO |
| 004 | [Boutons du site public : fondu au survol et retour au clic](004-retour-au-clic-boutons-site-public.md) | MEDIUM | TODO |

## Ordre d'exécution recommandé

1. **003** : jetons de mouvement (aucune dépendance)
2. **002** : supprimer la règle globale qui coupe tout
3. **004** : boutons (dépend de 003 et 002)
4. **001** : indépendant, à faire à n'importe quel moment

## Dépendances

- 004 → 003 (utilise `--ease-out`, `--duration-hover`, `--duration-press`)
- 004 → 002 (sinon la règle `0.01ms !important` annule les transitions des boutons)

## Non retenus pour l'instant

- Menu mobile qui apparaît d'un coup (`src/components/layout/Header.tsx:52-67`) et bouton or au survol incohérent (`page.tsx:97`) : à traiter pendant le design du site public.
- Message après envoi en fondu, barres du sélecteur de période des statistiques : ajouts optionnels.

Exécuter un plan : `improve-animations execute plans/00X-….md`
