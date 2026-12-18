# 006 — V2 : ouverture du menu mobile plus rapide, cascade irrégulière

- **Status**: TODO
- **Commit**: 49eb9bd
- **Severity**: MEDIUM
- **Category**: Easing & duration / Cohesion (stagger)
- **Estimated scope**: 1 fichier CSS, ~30 lignes
- **Depends on**: rien (peut suivre 005, même fichier)
- **Version**: V2

## Problem

Le menu mobile s'ouvre trop lentement pour un geste fait plusieurs fois par visite :

- le rideau (`clip-path`) dure **520ms** (au-dessus du plafond de 500ms des tiroirs) ;
- chaque lien monte en **520ms**, avec un délai qui commence à **80ms** et augmente de
  **35ms à chaque fois** (cascade régulière, donc mécanique) ;
- le dernier élément s'immobilise vers **850ms**.

```css
/* src/app/(labaya-v2)/_ui/styles/menu.css:77-85 — current */
  :where(html.labaya-v2-root) nav#navigation.open {
    visibility: visible;
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transition:
      clip-path 520ms cubic-bezier(0.32, 0.72, 0, 1),
      opacity 200ms ease,
      visibility 0s;
  }
```

```css
/* src/app/(labaya-v2)/_ui/styles/menu.css:92-99 — current (état fermé des liens) */
  :where(html.labaya-v2-root) nav#navigation > a,
  :where(html.labaya-v2-root) nav#navigation > .submenu,
  :where(html.labaya-v2-root) nav#navigation > .nav-foot {
    opacity: 0;
    transform: translateY(14px);
    transition:
      opacity 160ms ease,
      transform 160ms ease;
  }
```

```css
/* src/app/(labaya-v2)/_ui/styles/menu.css:140-170 — current (état ouvert + délais) */
  :where(html.labaya-v2-root) nav#navigation.open > * {
    opacity: 1;
    transform: none;
    transition:
      opacity 380ms ease-out,
      transform 520ms cubic-bezier(0.23, 1, 0.32, 1);
  }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(1) { transition-delay: 80ms; }
  … :nth-child(2) 115ms, (3) 150ms, (4) 185ms, (5) 220ms, (6) 255ms, (7) 290ms
  :where(html.labaya-v2-root) nav#navigation.open > .nav-foot { transition-delay: 330ms; }
```

## Target

Rideau : 420ms, courbe tiroir iOS. Liens : opacité 200ms + mouvement 300ms en ease-out
fort, déplacement réduit à 12px, délais **irréguliers et resserrés** (écarts 30, 25, 20,
20, 15, 15ms). Fin de toute l'ouverture ≈ 480ms. Fermeture des liens : 120ms (plus rapide
que le rideau de 220ms du plan 005).

```css
/* target — ouverture du panneau */
  :where(html.labaya-v2-root) nav#navigation.open {
    visibility: visible;
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transition:
      clip-path 420ms cubic-bezier(0.32, 0.72, 0, 1),
      opacity 200ms cubic-bezier(0.23, 1, 0.32, 1),
      visibility 0s;
  }

/* target — état fermé des liens */
    opacity: 0;
    transform: translateY(12px);
    transition:
      opacity 120ms cubic-bezier(0.23, 1, 0.32, 1),
      transform 120ms cubic-bezier(0.23, 1, 0.32, 1);

/* target — état ouvert des liens */
  :where(html.labaya-v2-root) nav#navigation.open > * {
    opacity: 1;
    transform: none;
    transition:
      opacity 200ms cubic-bezier(0.23, 1, 0.32, 1),
      transform 300ms cubic-bezier(0.23, 1, 0.32, 1);
  }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(1) { transition-delay: 40ms; }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(2) { transition-delay: 70ms; }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(3) { transition-delay: 95ms; }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(4) { transition-delay: 115ms; }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(5) { transition-delay: 135ms; }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(6) { transition-delay: 150ms; }
  :where(html.labaya-v2-root) nav#navigation.open > :nth-child(7) { transition-delay: 165ms; }
  :where(html.labaya-v2-root) nav#navigation.open > .nav-foot { transition-delay: 180ms; }
```

## Repo conventions to follow

- Garder le préfixe `:where(html.labaya-v2-root)` et le format multi-lignes de Prettier
  (une propriété de `transition` par ligne). Exemplaire : `menu.css`, règle `.lbv2 header.is-pinned`.

## Steps

1. `menu.css`, règle `nav#navigation.open` (≈ l. 77) : remplacer la `transition` par celle de la Target.
2. `menu.css`, règle des liens fermés (≈ l. 92) : `translateY(14px)` → `translateY(12px)`,
   puis remplacer la `transition` par celle de la Target.
3. `menu.css`, règle `nav#navigation.open > *` (≈ l. 140) : remplacer la `transition`.
4. `menu.css`, les 8 règles `transition-delay` (≈ l. 147-170) : remplacer les valeurs par
   40, 70, 95, 115, 135, 150, 165 ms et 180ms pour `.nav-foot`.
5. Ne pas toucher au bloc `@media (max-width: 1000px) and (prefers-reduced-motion: reduce)`
   (il remet déjà `transition-delay: 0s` et retire le mouvement).

## Boundaries

- Ne PAS toucher la règle de fermeture du panneau (plan 005).
- Ne PAS changer le markup ni `Behaviors.tsx`.
- Ne PAS ajouter de `@keyframes` : tout reste en transitions (interruptible si l'on rouvre vite).
- Si le code ne correspond pas aux extraits, ARRÊTER et signaler.

## Verification

- **Mechanical** : Prettier OK, `next build` OK.
- **Feel check** (390 px) :
  - Ouvrir le menu : le rideau descend franchement, les liens arrivent presque ensemble,
    en léger escalier ; rien ne bouge encore après ~0,5 s.
  - Ouvrir puis refermer très vite (double appui) : aucune animation ne repart de zéro.
  - DevTools → Animations à 10 % : les écarts entre liens diminuent (cascade qui accélère).
  - Rendering → `prefers-reduced-motion: reduce` : fondu seul, sans montée ni délai
    (dépend aussi du plan 007).
- **Done when** : plus de `520ms` ni `380ms` dans `menu.css` ; dernier délai = 180ms.
