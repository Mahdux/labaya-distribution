# 007 — V2 : « réduire les animations » garde le fondu du menu

- **Status**: TODO
- **Commit**: 49eb9bd
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 1 fichier CSS, ~6 lignes
- **Version**: V2

## Problem

Quand le système demande de réduire les animations, une règle globale de la V2 coupe
**toutes** les transitions et animations avec `!important` :

```css
/* src/app/(labaya-v2)/_ui/styles/labaya.css:2243-2252 — current */
@media (prefers-reduced-motion: reduce) {
  :where(html.labaya-v2-root) {
    scroll-behavior: auto;
  }
  :where(html.labaya-v2-root) *,
  :where(html.labaya-v2-root) *::before,
  :where(html.labaya-v2-root) *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

Or `menu.css` prévoit déjà, pour ce cas, un **fondu doux de 200ms** sans mouvement :

```css
/* src/app/(labaya-v2)/_ui/styles/menu.css:204-222 — current (jamais appliqué) */
@media (max-width: 1000px) and (prefers-reduced-motion: reduce) {
  :where(html.labaya-v2-root) nav#navigation,
  :where(html.labaya-v2-root) nav#navigation.open {
    clip-path: none;
    transition:
      opacity 200ms ease,
      visibility 0s linear 200ms;
  }
  …
  :where(html.labaya-v2-root) nav#navigation > *,
  :where(html.labaya-v2-root) nav#navigation.open > * {
    transform: none;
    transition: opacity 200ms ease;
    transition-delay: 0s;
  }
}
```

Le `!important` l'emporte : avec le mouvement réduit, le menu plein écran apparaît et
disparaît **d'un coup**, ce qui désoriente. Réduire les animations, c'est en garder moins
et de plus douces, pas zéro : les fondus d'opacité, qui aident à comprendre, restent.

## Target

Exclure de la règle globale les éléments du menu qui ont leur propre version douce
(`#navigation`, ses enfants directs, `.subnav`, `.menu-label`). Les exclure **dans un
`:where()`** pour ne pas augmenter la spécificité :

```css
/* target */
@media (prefers-reduced-motion: reduce) {
  :where(html.labaya-v2-root) {
    scroll-behavior: auto;
  }
  :where(html.labaya-v2-root)
    :where(*:not(#navigation, #navigation > *, .subnav, .menu-label)),
  :where(html.labaya-v2-root) *::before,
  :where(html.labaya-v2-root) *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

## Repo conventions to follow

- Les règles V2 commencent par `:where(html.labaya-v2-root)` (spécificité nulle pour la racine).
- Exemplaire de version douce déjà écrite : `menu.css:204-222` (ci-dessus).

## Steps

1. Dans `src/app/(labaya-v2)/_ui/styles/labaya.css` (≈ l. 2247), remplacer le premier
   sélecteur `:where(html.labaya-v2-root) *,` par
   `:where(html.labaya-v2-root) :where(*:not(#navigation, #navigation > *, .subnav, .menu-label)),`.
2. Garder `*::before` et `*::after` tels quels.
3. Vérifier que `menu.css:204-222` n'utilise que `opacity` (pas de `transform`, pas de `clip-path`) : c'est le cas.

## Boundaries

- Ne PAS supprimer la règle globale : les autres animations du site restent coupées en mouvement réduit.
- Ne PAS toucher `src/app/(frontend)` (V1).
- Si le code ne correspond pas, ARRÊTER et signaler.

## Verification

- **Mechanical** : Prettier OK, `next build` OK.
- **Feel check** : DevTools → Rendering → « Emulate CSS media feature prefers-reduced-motion: reduce », viewport 390 px.
  - Ouvrir le menu : il **apparaît en fondu** (≈ 200ms), sans rideau, sans montée des liens.
  - Le refermer : fondu de sortie, pas de disparition sèche.
  - Ailleurs sur la page (cartes, hero), rien ne bouge : la règle globale s'applique toujours.
- **Done when** : avec le mouvement réduit, `getComputedStyle(document.getElementById('navigation')).transitionDuration`
  contient `0.2s`.
