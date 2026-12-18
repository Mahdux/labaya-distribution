# 005 — V2 : fermeture du menu mobile en ease-out (plus en ease-in)

- **Status**: TODO
- **Commit**: 49eb9bd
- **Severity**: HIGH
- **Category**: Easing & duration
- **Estimated scope**: 1 fichier CSS, 4 lignes
- **Version**: V2 (maquette, branche `claude/labaya-v2-preview`)

## Problem

Sur mobile (≤ 1000 px), le panneau plein écran du menu se referme avec la courbe
`cubic-bezier(0.4, 0, 1, 1)`, qui est une courbe **ease-in** : le mouvement démarre
lentement, au moment précis où l'utilisateur regarde. La fermeture paraît molle et en
retard sur le doigt. Une sortie doit utiliser une courbe **ease-out** forte, et être plus
rapide que l'entrée.

```css
/* src/app/(labaya-v2)/_ui/styles/menu.css:69-75 — current */
    clip-path: inset(0 0 100% 0);
    transition:
      clip-path 240ms cubic-bezier(0.4, 0, 1, 1),
      opacity 200ms ease,
      visibility 0s linear 240ms;
    animation: none;
```

## Target

```css
/* target — même bloc */
    clip-path: inset(0 0 100% 0);
    transition:
      clip-path 220ms cubic-bezier(0.23, 1, 0.32, 1),
      opacity 180ms cubic-bezier(0.23, 1, 0.32, 1),
      visibility 0s linear 220ms;
    animation: none;
```

Le délai de `visibility` doit rester **égal** à la durée du `clip-path` (220ms), sinon le
panneau disparaît avant la fin du rideau.

## Repo conventions to follow

- Le CSS de la V2 est écrit avec le préfixe `:where(html.labaya-v2-root)` ; ne pas le modifier.
- La courbe `cubic-bezier(0.23, 1, 0.32, 1)` est déjà utilisée pour l'en-tête fixé :
  `menu.css` → `.lbv2 header.is-pinned { transition: transform 240ms cubic-bezier(0.23, 1, 0.32, 1); }`.

## Steps

1. Dans `src/app/(labaya-v2)/_ui/styles/menu.css`, dans la règle
   `:where(html.labaya-v2-root) nav#navigation { … }` située dans `@media (max-width: 1000px)`
   (vers la ligne 55), remplacer les 3 lignes de `transition` par le bloc **Target**.
2. Ne rien changer à la règle `nav#navigation.open` (l'ouverture est traitée par le plan 006).

## Boundaries

- Ne PAS toucher l'ouverture (`nav#navigation.open`), ni les liens, ni le bloc `prefers-reduced-motion`.
- Ne PAS modifier le JS (`_ui/shared/Behaviors.tsx`) ni le markup.
- Si le code trouvé ne correspond pas à l'extrait (dérive depuis le commit), ARRÊTER et le signaler.

## Verification

- **Mechanical** : `./node_modules/.bin/prettier --check "src/app/(labaya-v2)/_ui/styles/menu.css"` → OK ;
  `next build` réussit.
- **Feel check** (viewport 390 px, `/labaya-v2.preview`) : ouvrir le menu, appuyer sur « Fermer ».
  - Le rideau remonte **immédiatement** dès l'appui, sans temps mort au début.
  - Dans DevTools → Animations, lecture à 10 % : la vitesse est maximale au départ et ralentit à la fin.
  - Le panneau reste visible jusqu'à la fin du rideau (pas de disparition sèche avant).
- **Done when** : plus aucune occurrence de `cubic-bezier(0.4, 0, 1, 1)` dans `menu.css`.
