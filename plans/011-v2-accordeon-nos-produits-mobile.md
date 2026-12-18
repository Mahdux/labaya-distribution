# 011 — V2 : sur mobile, « Nos produits » s'ouvre en glissant au lieu de faire sauter les liens

- **Status**: DONE
- **Commit**: 49eb9bd
- **Severity**: LOW
- **Category**: Missed opportunity
- **Estimated scope**: 1 fichier CSS, ~35 lignes
- **Depends on**: 007 (`.subnav` exclu de la règle globale de mouvement réduit), 008 (même fichier, sous-menu ordinateur)
- **Version**: V2

## Problem

Dans le menu mobile plein écran (≤ 1000 px), toucher la flèche de « Nos produits » affiche
la liste des gammes : les liens du dessous (Professionnels, Particuliers, Contact) **sautent**
d'un coup vers le bas. La liste elle-même joue l'animation `lbv2-enter` (montée de 9px),
qui ne fait pas glisser la hauteur et n'a pas de sortie.

```css
/* src/app/(labaya-v2)/_ui/styles/labaya.css:278 — current (règle de base, s'applique aussi au mobile) */
  animation: lbv2-enter 0.25s ease-out;
```

```css
/* src/app/(labaya-v2)/_ui/styles/labaya.css:1291-1296 — current (mobile) */
  :where(html.labaya-v2-root) .subnav {
    position: static;
    color: var(--ivory);
    background: color-mix(in srgb, var(--ivory) 8%, transparent);
    box-shadow: none;
  }
```

Le JS (`Behaviors.tsx:493-494`) ne fait que basculer `hidden` ; on ne le change pas.

## Target

Faire glisser la **hauteur** de 0 à `auto` (et inversement) avec `interpolate-size:
allow-keywords`, 250ms à l'ouverture, 180ms à la fermeture, ease-out fort ; fondu en même
temps. Une hauteur mesurée est l'exception admise à « n'animer que transform et opacity ».

```css
/* target — à ajouter à la fin de src/app/(labaya-v2)/_ui/styles/menu.css */
@media (max-width: 1000px) {
  :where(html.labaya-v2-root) nav#navigation {
    interpolate-size: allow-keywords;
  }
  :where(html.labaya-v2-root) nav#navigation .subnav {
    animation: none;
    height: auto;
    overflow: hidden;
    opacity: 1;
    transition:
      height 250ms cubic-bezier(0.23, 1, 0.32, 1),
      opacity 200ms cubic-bezier(0.23, 1, 0.32, 1),
      display 250ms allow-discrete;
  }
  @starting-style {
    :where(html.labaya-v2-root) nav#navigation .subnav {
      height: 0;
      opacity: 0;
    }
  }
  :where(html.labaya-v2-root) nav#navigation .subnav[hidden] {
    height: 0;
    opacity: 0;
    transition-duration: 180ms;
  }
}
@media (max-width: 1000px) and (prefers-reduced-motion: reduce) {
  :where(html.labaya-v2-root) nav#navigation .subnav,
  :where(html.labaya-v2-root) nav#navigation .subnav[hidden] {
    transition:
      opacity 150ms ease,
      display 150ms allow-discrete;
  }
  @starting-style {
    :where(html.labaya-v2-root) nav#navigation .subnav {
      height: auto;
    }
  }
  :where(html.labaya-v2-root) nav#navigation .subnav[hidden] {
    height: auto;
  }
}
```

Navigateurs : `interpolate-size` existe dans Chrome/Edge 129+. Sur Safari et Firefox, la
liste apparaît en fondu (la hauteur saute encore), ce qui reste mieux qu'aujourd'hui.
Le `padding` de `.subnav` (`var(--s-3)`) reste visible pendant que la hauteur vaut 0 : si
c'est gênant au ralenti, ajouter `padding-block: 0` dans les deux états fermés et
`padding-block: var(--s-3)` dans l'état ouvert (même transition, 250ms).

## Repo conventions to follow

- Les règles du menu mobile vivent dans `menu.css`, dans `@media (max-width: 1000px)`.
- Exemplaire de transition d'ouverture déjà en place : `menu.css`, `nav#navigation.open`.

## Steps

1. Ajouter le bloc **Target** à la fin de `src/app/(labaya-v2)/_ui/styles/menu.css`, **après** le bloc du plan 008.
2. Ne pas modifier `labaya.css` (le `animation: none` de la Target annule `lbv2-enter` dans le menu).

## Boundaries

- Ne PAS toucher le sous-menu ordinateur (plan 008).
- Ne PAS modifier `Behaviors.tsx` ni le markup.
- Le bouton flèche garde sa cible de 52px.

## Verification

- **Mechanical** : Prettier OK, `next build` OK.
- **Feel check** (390 px, Chrome) : ouvrir le menu, toucher la flèche de « Nos produits ».
  - La liste s'ouvre en glissant ; Professionnels, Particuliers et Contact descendent en douceur.
  - Toucher de nouveau : la liste se replie en 180ms, les liens remontent.
  - Toucher deux fois très vite : le repli repart de la hauteur courante, sans saut.
  - DevTools → Animations à 10 % : pas de « double image » ni de texte qui déborde pendant le glissement.
  - En mouvement réduit : fondu seul.
- **Done when** : dans Chrome, la hauteur de `#subnav` passe par des valeurs intermédiaires pendant l'ouverture.
