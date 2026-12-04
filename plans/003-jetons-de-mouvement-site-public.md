# 003 — Jetons de mouvement communs pour le site public

- **Status**: TODO
- **Commit**: 9be1c64
- **Severity**: MEDIUM
- **Category**: Cohesion & tokens
- **Estimated scope**: 1 fichier, ~12 lignes
- **Depends on**: aucun. À exécuter **avant** le plan 004, qui utilise ces jetons.

## Problem

Le thème Tailwind du site public ne définit aucune courbe ni durée d'animation :

```css
/* src/app/(frontend)/globals.css:9-17 — current */
@theme {
  --color-brand: #113d32;
  --color-brand-700: #20453a;
  --color-gold: #cbae75;
  --color-cream: #faf7f0;
  --color-ink: #1d2421;

  --font-sans: var(--font-cairo), system-ui, -apple-system, 'Segoe UI', sans-serif;
}
```

Les courbes par défaut de Tailwind (`ease-out` = `cubic-bezier(0, 0, 0.2, 1)`) sont trop
molles : elles manquent de franchise pour qu'une animation paraisse voulue. Sans jetons
communs, chaque composant du futur design choisira ses propres valeurs, et le site
manquera de cohérence. Le back-office utilise déjà ces mêmes valeurs
(`src/app/(payload)/custom.scss`, `:root`, PR #11).

## Target

Redéfinir les courbes dans `@theme`. Tailwind 4 génère alors les classes `ease-out`,
`ease-in-out`, `ease-drawer` avec ces valeurs. On ajoute aussi les durées de référence :

```css
/* target — src/app/(frontend)/globals.css */
@theme {
  --color-brand: #113d32;
  --color-brand-700: #20453a;
  --color-gold: #cbae75;
  --color-cream: #faf7f0;
  --color-ink: #1d2421;

  --font-sans: var(--font-cairo), system-ui, -apple-system, 'Segoe UI', sans-serif;

  /* Mouvement (mêmes valeurs que le back-office) */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1); /* entrées, sorties, retours au clic */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1); /* déplacement à l'écran */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1); /* tiroirs, menu mobile */
  --duration-hover: 150ms; /* couleurs au survol */
  --duration-press: 160ms; /* retour au clic */
  --duration-popover: 200ms; /* menus, info-bulles */
}
```

Règles d'usage, à rappeler dans le commentaire au-dessus de `@theme` :
- entrée et sortie : `ease-out`. Ne jamais utiliser `ease-in` sur l'interface.
- toute animation d'interface reste sous 300 ms (les modales et tiroirs peuvent aller jusqu'à 500 ms).

## Repo conventions to follow

- Les jetons de marque vivent dans `@theme` de `src/app/(frontend)/globals.css` ; commentaires en français en fin de ligne.
- Exemple déjà en place : le bloc `:root` en tête de `src/app/(payload)/custom.scss` (`--ease-out`, `--duration-hover`, `--duration-press`).

## Steps

1. Ouvrir `src/app/(frontend)/globals.css`.
2. Dans `@theme { … }`, après la ligne `--font-sans: …;`, ajouter une ligne vide puis les 7 lignes du bloc « Mouvement » de la cible.
3. Dans le commentaire d'en-tête (lignes 3-8), ajouter avant ` */` :
   ` * Mouvement : courbes et durées dans @theme (ease-out pour entrer/sortir, jamais ease-in ; < 300 ms).`

## Boundaries

- Ne modifier que `src/app/(frontend)/globals.css`.
- N'ajouter aucune classe ni animation dans les composants : c'est le rôle du plan 004.
- Ne pas changer les valeurs ci-dessus (elles sont alignées avec le back-office).
- Si le code trouvé ne correspond pas à l'extrait « current », S'ARRÊTER et le signaler.

## Verification

- **Mechanical**: `npx pnpm@10 build` réussit ; dans le CSS généré (`.next/static/css/*.css`), `--ease-out:cubic-bezier(.23,1,.32,1)` est présent.
- **Feel check**: aucun changement visible attendu (aucun composant ne s'en sert encore).
- **Done when**: les 6 jetons sont dans `@theme` et la classe Tailwind `ease-out` produit `cubic-bezier(0.23, 1, 0.32, 1)`.
