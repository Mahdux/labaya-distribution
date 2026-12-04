# 004 — Boutons du site public : fondu au survol et retour au clic

- **Status**: DONE
- **Commit**: 9be1c64
- **Severity**: MEDIUM
- **Category**: Physicality & origin
- **Estimated scope**: 1 fichier CSS + 8 fichiers (ajout d'une classe), ~25 lignes
- **Depends on**: plan 003 (jetons `--ease-out`, `--duration-hover`, `--duration-press`) et plan 002 (sinon la règle globale coupe ces transitions en mode « mouvement réduit »)

## Problem

Aucun bouton ni lien-bouton du site public ne réagit au clic, et la couleur au survol
change d'un coup (aucune transition). Or un bouton doit montrer immédiatement qu'il a
reçu l'appui. Emplacements, code actuel :

```tsx
// src/components/layout/Header.tsx:42
className="hidden rounded bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 sm:inline-block"
// src/app/(frontend)/[locale]/page.tsx:37
className="rounded bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-700"
// src/app/(frontend)/[locale]/page.tsx:97
className="mt-6 inline-block rounded bg-gold px-5 py-3 font-semibold text-brand hover:opacity-90"
// src/app/(frontend)/[locale]/produits/[slug]/page.tsx:130
className="rounded bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-700"
// src/app/(frontend)/[locale]/espace-pro/page.tsx:35
className="mt-6 inline-block rounded bg-brand px-5 py-2 font-semibold text-white hover:bg-brand-700"
// src/components/forms/QuoteForm.tsx:152
className="rounded bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
// src/components/forms/PartnershipForm.tsx:100
className="rounded bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
// src/components/layout/LocaleSwitcher.tsx:21
className="rounded border border-brand/20 px-3 py-1 text-sm font-semibold text-brand hover:bg-brand/5"
// src/app/(frontend)/[locale]/produits/page.tsx:49
className="inline-block rounded-full border border-brand/20 bg-white px-4 py-1 text-sm text-brand hover:bg-brand/5"
```

## Target

Une classe `btn` commune dans `globals.css`, ajoutée **en premier** dans le `className`
de chacun des 9 éléments ci-dessus. Les autres classes restent inchangées.

```css
/* target — src/app/(frontend)/globals.css, nouveau bloc après @layer base { … } */
@layer components {
  /* Boutons : couleur en fondu au survol, légère réduction à l'appui. */
  .btn {
    transition:
      background-color var(--duration-hover) var(--ease-out),
      border-color var(--duration-hover) var(--ease-out),
      color var(--duration-hover) var(--ease-out),
      opacity var(--duration-hover) var(--ease-out),
      transform var(--duration-press) var(--ease-out);
  }

  .btn:active:not(:disabled) {
    transform: scale(0.97);
  }

  /* Mouvement réduit : la couleur change toujours, le bouton ne bouge plus. */
  @media (prefers-reduced-motion: reduce) {
    .btn:active:not(:disabled) {
      transform: none;
    }
  }
}
```

Exemple de résultat :

```tsx
// src/app/(frontend)/[locale]/page.tsx:37 — target
className="btn rounded bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-700"
```

Note : `transition: all` est interdit (il animerait des propriétés imprévues hors GPU) ;
garder la liste explicite ci-dessus.

## Repo conventions to follow

- Styles globaux dans `src/app/(frontend)/globals.css`, commentaires en français.
- Classes Tailwind logiques pour le RTL ; ici aucune classe directionnelle n'est ajoutée.
- Même comportement que le back-office : `src/app/(payload)/custom.scss`, bloc « Retour au clic » (`scale(0.97)`, 160 ms, `--ease-out`).

## Steps

1. Vérifier que les plans 002 et 003 sont faits (`--ease-out` présent dans `@theme`, plus de règle `0.01ms !important`). Sinon S'ARRÊTER.
2. Dans `src/app/(frontend)/globals.css`, ajouter le bloc `@layer components { … }` de la cible juste après la fin du bloc `@layer base { … }`.
3. Pour chacun des 9 emplacements listés dans « Problem », ajouter `btn ` au début de la chaîne `className` (ex. `className="btn rounded bg-brand …"`). Ne rien retirer.

## Boundaries

- Ne modifier que `globals.css` et les 9 `className` listés.
- Ne pas changer couleurs, tailles, marges ni textes. En particulier, garder `hover:opacity-90` du bouton or (sa couleur de survol sera revue pendant le design).
- Ne pas animer les liens texte (menu, pied de page) : leur changement de couleur reste instantané.
- Ne pas ajouter de dépendance.
- Si un emplacement ne correspond pas à l'extrait (dérive depuis le commit 9be1c64), S'ARRÊTER et le signaler.

## Verification

- **Mechanical**: `npx tsc --noEmit`, `npx pnpm@10 lint`, `npx pnpm@10 build` sans erreur ; `grep -rn '"btn ' src | wc -l` donne 9.
- **Feel check**:
  - Sur `/fr`, survoler « Voir les produits » : le vert fonce en fondu (≈150 ms), sans à-coup.
  - Maintenir le clic : le bouton se réduit légèrement (0,97) dès l'appui, et revient en relâchant.
  - DevTools > Animations, vitesse 10 % : la réduction part immédiatement (courbe franche), elle ne démarre pas lentement.
  - Bouton « Envoyer » désactivé pendant l'envoi : aucune réduction à l'appui.
  - DevTools > Rendering > `prefers-reduced-motion: reduce` : la couleur change toujours, le bouton ne se réduit plus.
  - Sur téléphone (ou émulation tactile), aucun survol ne reste « collé » après un tap. C'est déjà le cas grâce au `hover:` de Tailwind 4.
- **Done when**: les 9 éléments ont `btn` et tous les contrôles ci-dessus passent.
