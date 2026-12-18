# 010 — V2 : le mot « Menu » devient « Fermer » en fondu

- **Status**: TODO
- **Commit**: 49eb9bd
- **Severity**: LOW
- **Category**: Missed opportunity
- **Estimated scope**: 1 fichier TSX, ~10 lignes
- **Depends on**: 007 (`.menu-label` est exclu de la règle globale de mouvement réduit)
- **Version**: V2

## Problem

Sur mobile, le libellé à côté de l'icône change de texte d'un coup quand le menu s'ouvre
ou se ferme. Le changement saute aux yeux alors que l'icône, elle, se transforme en
douceur. Code actuel :

```tsx
// src/app/(labaya-v2)/_ui/shared/Behaviors.tsx:456-457 — current (dans syncMenu)
      const label = document.querySelector('.menu-label')
      if (label) label.textContent = open ? 'Fermer' : 'Menu'
```

`syncMenu` est appelée par un `MutationObserver` sur la classe de `#navigation`
(`Behaviors.tsx:459-460`), donc aussi au premier rendu.

## Target

Changer le texte **seulement s'il change**, puis jouer un fondu d'entrée du nouveau mot
avec l'API Web Animations : opacité 0 → 1 et flou 2px → 0, 150ms, ease-out fort.
En mouvement réduit : fondu d'opacité seul, sans flou.

```tsx
// target — remplace les 2 lignes ci-dessus
      const label = document.querySelector<HTMLElement>('.menu-label')
      const word = open ? 'Fermer' : 'Menu'
      if (label && label.textContent !== word) {
        label.textContent = word
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        label.animate(
          reduce
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, filter: 'blur(2px)' },
                { opacity: 1, filter: 'blur(0px)' },
              ],
          { duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
        )
      }
```

`Element.animate()` est interruptible et tourne sur le compositeur ; aucune règle CSS n'est nécessaire.

## Repo conventions to follow

- Tout le comportement V2 vit dans `Behaviors.tsx`, dans le même `useEffect` ; ne pas créer d'autre fichier.
- Le libellé a déjà `min-width: 3.2em; text-align: right` (`menu.css:397-404`) : la largeur ne saute pas.

## Steps

1. Dans `Behaviors.tsx`, remplacer les lignes 456-457 par le bloc **Target**.
2. Ne rien changer d'autre dans `syncMenu` (le `inert` doit rester).

## Boundaries

- Ne PAS modifier `Frame.tsx` (le markup reste `<b className="menu-label" aria-hidden="true">Menu</b>`).
- Ne PAS animer l'`aria-label` du bouton (il change déjà correctement, ligne 473).

## Verification

- **Mechanical** : `./node_modules/.bin/tsc --noEmit -p .` sans nouvelle erreur ;
  `./node_modules/.bin/eslint "src/app/(labaya-v2)/_ui/shared"` sans nouvelle erreur ; `next build` OK.
- **Feel check** (390 px) :
  - Appui sur Menu : « Fermer » apparaît en un fondu net et court, synchronisé avec la croix.
  - Appuis très rapides : aucun clignotement, aucune animation au chargement de la page.
  - En mouvement réduit : fondu sans flou.
- **Done when** : au premier rendu aucune animation ne joue (`label.getAnimations().length === 0`) ; après un appui, une animation de 150ms a joué.
