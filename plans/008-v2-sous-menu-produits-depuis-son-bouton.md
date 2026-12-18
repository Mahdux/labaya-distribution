# 008 — V2 : le sous-menu « Nos produits » s'ouvre depuis son bouton et se referme en douceur

- **Status**: DONE
- **Commit**: 49eb9bd
- **Severity**: MEDIUM
- **Category**: Physicality & origin / Interruptibility
- **Estimated scope**: 1 fichier CSS, ~35 lignes
- **Depends on**: 007 (`.subnav` est exclu de la règle globale de mouvement réduit ; ce plan
  fournit donc sa propre version réduite)
- **Version**: V2

## Problem

Sur ordinateur (≥ 1001 px), le panneau blanc du sous-menu « Nos produits » :

1. **monte de 9px** depuis le bas alors qu'il pend sous son bouton : il devrait descendre
   depuis le bouton, en grandissant légèrement depuis son coin haut-gauche ;
2. utilise une **animation `@keyframes`** : si l'on clique vite deux fois, elle repart de zéro ;
3. n'a **aucune sortie** : le JS pose `hidden` (`display: none !important`), il disparaît d'un coup.

```css
/* src/app/(labaya-v2)/_ui/styles/labaya.css:268-279 — current */
:where(html.labaya-v2-root) .subnav {
  position: absolute;
  left: -24px;
  top: 100%;
  min-width: 242px;
  background: var(--ivory);
  color: var(--green);
  box-shadow: 0 20px 50px color-mix(in srgb, var(--green) 24%, transparent);
  border-radius: 16px;
  padding: var(--s-3);
  animation: lbv2-enter 0.25s ease-out;
}
```

```css
/* src/app/(labaya-v2)/_ui/styles/labaya.css:70-72 — current */
:where(html.labaya-v2-root) [hidden] {
  display: none !important;
}
```

Le JS (`_ui/shared/Behaviors.tsx:493-501`) bascule seulement `panel.hidden` : il ne faut pas le changer.

## Target

Transitions (interruptibles) au lieu du `@keyframes` ; entrée avec `@starting-style` ;
sortie en animant `display` grâce à `transition-behavior: allow-discrete` (une transition
passe au-dessus d'un `!important` dans la cascade). Entrée 180ms, sortie 120ms, ease-out fort.
Seulement sur ordinateur : sur mobile le sous-menu est un accordéon (plan 011).

```css
/* target — à ajouter à la fin de src/app/(labaya-v2)/_ui/styles/menu.css */
@media (min-width: 1001px) {
  :where(html.labaya-v2-root) .subnav {
    animation: none;
    transform-origin: top left;
    transition:
      opacity 180ms cubic-bezier(0.23, 1, 0.32, 1),
      transform 180ms cubic-bezier(0.23, 1, 0.32, 1),
      display 180ms allow-discrete;
  }
  @starting-style {
    :where(html.labaya-v2-root) .subnav {
      opacity: 0;
      transform: translateY(-4px) scale(0.97);
    }
  }
  :where(html.labaya-v2-root) .subnav[hidden] {
    opacity: 0;
    transform: translateY(-4px) scale(0.97);
    transition-duration: 120ms;
  }
  :where(html.labaya-v2-root) #navigation[lang='ar'] .subnav {
    transform-origin: top right;
  }
}
@media (min-width: 1001px) and (prefers-reduced-motion: reduce) {
  :where(html.labaya-v2-root) .subnav,
  :where(html.labaya-v2-root) .subnav[hidden] {
    transform: none;
    transition:
      opacity 150ms ease,
      display 150ms allow-discrete;
  }
  @starting-style {
    :where(html.labaya-v2-root) .subnav {
      transform: none;
    }
  }
}
```

Note navigateurs : `@starting-style` et `allow-discrete` existent dans Chrome 117+,
Safari 17.4+ et Firefox 129+. Ailleurs, le panneau s'ouvre et se ferme sans animation,
ce qui est acceptable.

## Repo conventions to follow

- `menu.css` est chargé en dernier (`layout.tsx`) : y placer les règles pour qu'elles l'emportent.
- RTL : `#navigation[lang='ar'] .subnav` existe déjà dans `labaya.css` (≈ l. 2639) ; l'origine passe à droite.

## Steps

1. Ajouter le bloc **Target** à la fin de `src/app/(labaya-v2)/_ui/styles/menu.css`.
2. Ne pas modifier `labaya.css:268-279` (le `animation: none` de la Target l'annule sur ordinateur ;
   l'animation reste sur mobile jusqu'au plan 011).
3. Ne pas modifier `Behaviors.tsx`.

## Boundaries

- Ne PAS supprimer la règle globale `[hidden] { display: none !important }`.
- Ne PAS toucher le sous-menu mobile (≤ 1000 px).
- Ne PAS changer le comportement de clic ni le focus.

## Verification

- **Mechanical** : Prettier OK, `next build` OK.
- **Feel check** (1440 px, n'importe quelle page V2) :
  - Clic sur « Nos produits » : le panneau descend de 4px et grandit depuis son coin haut-gauche, en 180ms.
  - Clic de nouveau (ou Échap, ou clic ailleurs) : il se referme en fondu, en 120ms — plus de disparition sèche.
  - Double clic rapide : pas de saut, l'animation repart de l'état courant.
  - DevTools → Animations à 10 % : l'origine est bien le coin haut-gauche.
  - En mouvement réduit : fondu seul, sans déplacement.
  - Le menu fixé en haut (après défilement) : même comportement.
- **Done when** : sur ordinateur, `getComputedStyle(subnav).animationName === 'none'` et l'ouverture / la fermeture sont animées.
