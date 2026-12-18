# Plans d'amélioration des animations

Rédigés par la skill `improve-animations` (grille d'Emil Kowalski) à partir de l'audit
du 4 décembre 2026, commit `9be1c64`. Chaque plan est autonome : un agent sans contexte
peut l'exécuter tel quel.

| # | Titre | Gravité | Statut |
|---|---|---|---|
| 001 | [Défilement après envoi de formulaire : respecter « réduire les animations »](001-scroll-formulaire-mouvement-reduit.md) | MEDIUM | DONE |
| 002 | [« Réduire les animations » : retirer le mouvement, pas tout](002-mouvement-reduit-sans-tout-couper.md) | MEDIUM | DONE |
| 003 | [Jetons de mouvement communs pour le site public](003-jetons-de-mouvement-site-public.md) | MEDIUM | DONE |
| 004 | [Boutons du site public : fondu au survol et retour au clic](004-retour-au-clic-boutons-site-public.md) | MEDIUM | DONE |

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

---

# V2 : animation du menu de navigation

Audit du 18 décembre 2026, commit `49eb9bd`, branche `claude/labaya-v2-preview`
(fichiers sous `src/app/(labaya-v2)/`). Ces plans ne touchent pas la V1.

| # | Titre | Gravité | Statut |
|---|---|---|---|
| 005 | [Fermeture du menu mobile en ease-out](005-v2-menu-mobile-fermeture-ease-out.md) | HIGH | TODO |
| 006 | [Ouverture du menu mobile plus rapide, cascade irrégulière](006-v2-menu-mobile-ouverture-plus-rapide.md) | MEDIUM | TODO |
| 007 | [« Réduire les animations » garde le fondu du menu](007-v2-mouvement-reduit-garder-le-fondu-du-menu.md) | MEDIUM | TODO |
| 008 | [Sous-menu « Nos produits » depuis son bouton, avec sortie](008-v2-sous-menu-produits-depuis-son-bouton.md) | MEDIUM | TODO |
| 009 | [Icône Menu ↔ croix et flèche avec une vraie courbe](009-v2-icones-menu-courbe-sur-place.md) | LOW | TODO |
| 010 | [« Menu » devient « Fermer » en fondu](010-v2-libelle-menu-fermer-en-fondu.md) | LOW (ajout) | TODO |
| 011 | [Accordéon « Nos produits » sur mobile qui glisse](011-v2-accordeon-nos-produits-mobile.md) | LOW (ajout) | TODO |

## Ordre d'exécution recommandé

1. **005** puis **006** : même fichier (`menu.css`), même panneau
2. **007** : mouvement réduit (prépare 008, 010, 011)
3. **008** : sous-menu ordinateur
4. **009** : courbes des icônes (indépendant)
5. **010** : libellé en fondu
6. **011** : accordéon mobile (après 008, même fichier)

## Dépendances

- 006 → 005 (conseillé : même règles voisines ; la sortie des liens de 006 doit rester plus courte que les 220ms du rideau de 005)
- 008, 010, 011 → 007 (ils fournissent leur propre version « mouvement réduit », que la règle globale écraserait sans 007)
- 011 → 008 (bloc ajouté après celui de 008 dans `menu.css`)
