# Labaya Distribution — site vitrine

Site vitrine de fruits et légumes surgelés (FR / AR), avec recettes pour les particuliers,
espace pro (demandes de devis et de partenariat) et back-office.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Payload CMS 3** intégré (back-office sur `/admin`, API sur `/api`)
- **SQLite** (fichier dans `data/`), migrable vers PostgreSQL
- **Resend** pour les emails, **Cloudflare Turnstile** contre le spam
- Hébergement prévu : un VPS (Docker + Caddy) derrière Cloudflare

## Démarrer en local

```bash
pnpm install
cp .env.example .env        # puis renseigner PAYLOAD_SECRET (openssl rand -hex 32)
mkdir -p data
pnpm dev
```

Ouvrir http://localhost:3000/admin : le premier compte créé devient administrateur.

## Scripts

| Commande | Rôle |
|---|---|
| `pnpm dev` | Serveur de développement |
| `pnpm build` / `pnpm start` | Build et serveur de production |
| `pnpm generate:types` | Régénère `src/payload-types.ts` après un changement de collection |
| `pnpm generate:importmap` | Régénère l'import map de l'admin |
| `pnpm test:int` | Tests unitaires et d'intégration (Vitest) |

## Structure

```
src/
  access/            Règles d'accès par rôle
  collections/       Produits, Catégories, Recettes, Devis, Partenariats, Médias, Utilisateurs
  globals/           Réglages du site (coordonnées, réseaux sociaux)
  fields/            Champs réutilisables (slug)
  lib/forms/         Validation Zod, anti-spam, limitation de débit, traitement des formulaires
  lib/notify.ts      Emails : alerte équipe + accusé de réception FR/AR
  app/(frontend)/    Site public et endpoints /forms/quote, /forms/partnership
  app/(payload)/     Back-office et API Payload
```

## Rôles

| Rôle | Accès |
|---|---|
| Administrateur | Tout, y compris les utilisateurs |
| Éditeur média | Produits, catégories, recettes, médias, réglages |
| Commercial | Demandes de devis et de partenariat |

Le public lit uniquement le contenu publié. Il ne peut pas créer de devis via l'API :
les demandes passent uniquement par les endpoints `/forms/*` (validation, honeypot,
Turnstile, 5 envois max par IP toutes les 10 minutes).

## Langues

Le contenu est localisé (`fr` par défaut, `ar` en RTL). Créez toujours un contenu
en français d'abord : le slug d'URL est généré depuis le titre français.
