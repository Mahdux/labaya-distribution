# 002 — « Réduire les animations » : retirer le mouvement, pas tout

- **Status**: DONE
- **Commit**: 9be1c64
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 1 fichier, ~10 lignes
- **Depends on**: à exécuter **avant** le plan 004 (qui gère le mouvement des boutons composant par composant)

## Problem

Le site public coupe **toutes** les animations et transitions quand l'utilisateur a
activé « réduire les animations », y compris les simples fondus et changements de
couleur qui aident à comprendre l'interface :

```css
/* src/app/(frontend)/globals.css:31-38 — current */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
```

« Réduire les animations » veut dire **moins de mouvement**, pas zéro retour visuel : on
garde l'opacité et la couleur, on retire les déplacements, agrandissements et
défilements animés. La règle actuelle, avec `!important` sur tous les éléments,
empêcherait aussi le futur design de proposer une version douce (fondu seul) de ses
animations.

## Target

Plus de règle globale avec `!important`. Chaque composant qui bouge déclare sa propre
variante « mouvement réduit » (voir plan 004 pour les boutons). Au niveau global, on ne
garde que le défilement :

```css
/* target — src/app/(frontend)/globals.css, à la place du bloc actuel */
  /*
   * « Réduire les animations » : chaque composant qui bouge déclare sa variante
   * (fondu et couleur gardés, mouvement retiré). Ici, seulement le défilement.
   */
  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }
  }
```

Et documenter la règle dans le commentaire d'en-tête du fichier (lignes 3-8), en ajoutant
cette ligne avant la fermeture `*/` :

```css
 * Mouvement : toute animation de déplacement/agrandissement prévoit sa variante
 * @media (prefers-reduced-motion: reduce) qui garde fondu et couleur.
```

## Repo conventions to follow

- Les règles de base sont dans `@layer base { … }` de `src/app/(frontend)/globals.css` ; le nouveau bloc reste à la même place, dans ce `@layer base`.
- Exemple de variante par composant déjà en place dans le back-office : `src/app/(payload)/custom.scss` (bloc « Réglage réduire les animations », en fin de fichier, PR #11).

## Steps

1. Ouvrir `src/app/(frontend)/globals.css`.
2. Remplacer le bloc `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { … } }` (lignes 31-38) par le bloc « target ».
3. Ajouter les deux lignes de documentation dans le commentaire d'en-tête (lignes 3-8), juste avant ` */`.

## Boundaries

- Ne modifier que `src/app/(frontend)/globals.css`.
- Ne pas toucher au back-office (`src/app/(payload)/`).
- Ne pas ajouter d'animation ici : ce plan ne fait que retirer la règle globale.
- Si le code trouvé ne correspond pas à l'extrait « current », S'ARRÊTER et le signaler.

## Verification

- **Mechanical**: `npx pnpm@10 lint` sans erreur ; `npx pnpm@10 build` réussit.
- **Feel check**:
  - DevTools > Rendering > « prefers-reduced-motion: reduce » : sur `/fr`, survoler un bouton vert, la couleur change toujours (après le plan 004, en fondu de 150 ms).
  - Aucune animation de déplacement n'existe encore sur le site public : rien d'autre ne doit changer visuellement.
- **Done when**: plus aucune règle `* { …-duration: 0.01ms !important }` dans le fichier, et le bloc `html { scroll-behavior: auto; }` est présent.
