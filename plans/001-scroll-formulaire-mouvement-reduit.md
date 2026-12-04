# 001 — Respecter « réduire les animations » au défilement après envoi d'un formulaire

- **Status**: DONE
- **Commit**: 9be1c64
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 1 fichier, 3 lignes

## Problem

Après l'envoi d'un formulaire (devis ou partenariat), le message de résultat est ramené
dans le champ de vision par un défilement **animé**, même pour les visiteurs qui ont
activé « réduire les animations » dans leur système. Le réglage CSS
`scroll-behavior: auto` de `globals.css` ne s'applique pas : `behavior: 'smooth'` passé
en JavaScript l'emporte toujours.

```tsx
/* src/components/forms/FormStatus.tsx:13-15 — current */
  useEffect(() => {
    if (status !== 'idle') ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [status])
```

Un défilement long et animé est exactement le type de mouvement qui peut provoquer un
malaise chez les personnes sensibles.

## Target

Défilement doux par défaut, instantané si l'utilisateur a demandé moins d'animations :

```tsx
/* target */
  useEffect(() => {
    if (status === 'idle') return
    // Défilement instantané si l'utilisateur a demandé moins d'animations.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }, [status])
```

## Repo conventions to follow

- Commentaires en français, courts, au-dessus de la ligne concernée (voir le reste du fichier).
- Composant client (`'use client'` en tête de fichier) : `window` est disponible dans `useEffect`.

## Steps

1. Ouvrir `src/components/forms/FormStatus.tsx`.
2. Remplacer exactement le bloc `useEffect` des lignes 13-15 par le bloc « target » ci-dessus.

## Boundaries

- Ne modifier que `src/components/forms/FormStatus.tsx`, et seulement ce `useEffect`.
- Ne pas changer le rendu (classes, rôles ARIA, textes).
- Ne pas ajouter de dépendance.
- Si le code trouvé ne correspond pas à l'extrait « current », S'ARRÊTER et le signaler.

## Verification

- **Mechanical**: `npx tsc --noEmit` et `npx pnpm@10 lint` sans erreur.
- **Feel check**:
  - Ouvrir `/fr/espace-pro/devis`, envoyer le formulaire vide puis rempli : la page défile en douceur jusqu'au message.
  - DevTools > Rendering > « Emulate CSS media feature prefers-reduced-motion: reduce » : refaire l'envoi, la page saute directement au message, sans défilement animé.
- **Done when**: les deux comportements ci-dessus sont observés.
