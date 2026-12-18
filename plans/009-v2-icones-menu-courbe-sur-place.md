# 009 — V2 : icône Menu ↔ croix et flèche « Nos produits » avec une vraie courbe

- **Status**: TODO
- **Commit**: 49eb9bd
- **Severity**: LOW
- **Category**: Easing & duration
- **Estimated scope**: 1 fichier CSS, 2 lignes
- **Version**: V2

## Problem

Deux icônes se transforment sur place avec la courbe par défaut du navigateur (`ease`),
trop molle pour un mouvement voulu :

```css
/* src/app/(labaya-v2)/_ui/styles/labaya.css:256-260 — current (flèche du sous-menu) */
:where(html.labaya-v2-root) .nav-products .ico {
  width: 16px;
  height: 16px;
  stroke-width: 2;
  transition: transform 0.25s;
}
```

```css
/* src/app/(labaya-v2)/_ui/styles/labaya.css:1251-1256 — current (deux traits ≡ → ✕, mobile) */
  :where(html.labaya-v2-root) .menu-toggle span {
    background: currentColor;
    width: 26px;
    height: 1.6px;
    transition: transform 0.25s;
  }
```

## Target

Un mouvement **sur place** (rotation, morphing) prend une courbe ease-in-out forte, 200ms :

```css
/* target — les deux règles */
    transition: transform 200ms cubic-bezier(0.77, 0, 0.175, 1);
```

## Repo conventions to follow

- Préfixe `:where(html.labaya-v2-root)` inchangé. Les positions finales des traits
  (`translateY(±4.3px) rotate(±45deg)`) sont dans `menu.css:405-410` : ne pas y toucher.

## Steps

1. `labaya.css` ≈ l. 259 : `transition: transform 0.25s;` → `transition: transform 200ms cubic-bezier(0.77, 0, 0.175, 1);`
2. `labaya.css` ≈ l. 1255 : même remplacement.

## Boundaries

- Ne PAS changer les angles ni les déplacements des traits.
- Ne PAS toucher d'autres `transition: transform 0.25s` éventuels hors de ces deux règles.
- Le mouvement réduit coupe déjà ces transitions (règle globale de `labaya.css`) : c'est voulu (rotation = mouvement).

## Verification

- **Mechanical** : Prettier OK, `next build` OK.
- **Feel check** :
  - 390 px : appui sur Menu → les deux traits se croisent en ✕ avec un départ et une fin doux, un milieu rapide ; même chose au retour.
  - 1440 px : clic sur « Nos produits » → la flèche pivote de 180° de la même façon.
  - Appuis rapides répétés : la rotation repart de l'angle courant (transition, pas keyframe).
- **Done when** : les deux règles contiennent `200ms cubic-bezier(0.77, 0, 0.175, 1)`.
