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

Prérequis : **Node.js 22.23.5 ou plus** (exigé par Payload) et **pnpm 10** (version figée
via `packageManager` ; sans pnpm installé : `npx pnpm@10 …`).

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
| `pnpm dev` | Serveur de développement (met d'abord la base à jour, une seule fois : voir `db:sync`) |
| `pnpm db:sync` | Aligne la base SQLite sur le code, en un seul processus (lancé avant `pnpm dev`) |
| `pnpm db:repair` | Répare la base de la page d'accueil après une mise à jour interrompue (sauvegarde la base avant toute correction) |
| `pnpm build` / `pnpm start` | Build et serveur de production |
| `pnpm generate:types` | Régénère `src/payload-types.ts` après un changement de collection |
| `pnpm generate:importmap` | Régénère l'import map de l'admin |
| `pnpm test:int` | Tests unitaires et d'intégration (Vitest) |
| `pnpm lint` | ESLint |
| `pnpm test:e2e` | Tests navigateur (Playwright) |

## Image Docker

L'adresse publique est figée dans les pages pendant le build ; sans elle, le build s'arrête.

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://votre-domaine.tn -t labaya .
```

## Structure

```
src/
  app/(frontend)/[locale]/   Pages publiques FR/AR (accueil, produits, catégories, recettes,
                             espace pro, à propos, contact, 404)
  app/(frontend)/forms/      Endpoints POST /forms/quote et /forms/partnership
  app/(payload)/             Back-office et API Payload (généré)
  app/sitemap.ts, robots.ts  SEO
  components/layout/         En-tête, pied de page, logo, sélecteur de langue
  components/catalog/        Cartes produit / recette
  components/forms/          Formulaires devis et partenariat (react-hook-form + Zod)
  components/ui/             Briques de mise en page
  i18n/                      Routage next-intl, langue de la requête
  messages/                  Textes de l'interface (fr.json, ar.json)
  proxy.ts                   Redirection / → /fr et détection de langue
  access/                    Règles d'accès par rôle
  collections/, globals/     Modèle de données Payload
  hooks/revalidateSite.ts    Vide le cache du site quand un contenu change
  lib/data.ts                Requêtes du site public (contenu publié uniquement)
  lib/seo.ts                 Métadonnées, hreflang, JSON-LD
  lib/forms/                 Validation partagée client/serveur, anti-spam, limitation de débit
  lib/notify.ts              Emails : alerte équipe + accusé de réception FR/AR
public/brand/                Logos (couleur et blanc)
```

## Conventions

- **Liens internes** : toujours `Link` de `@/i18n/navigation` (garde la langue dans l'URL).
- **RTL** : uniquement des classes logiques Tailwind (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`),
  jamais `ml-`/`mr-`/`left-`/`right-`. Valeurs techniques (« -18 °C ») isolées avec `<bdi>`.
- **Textes d'interface** : dans `src/messages/*.json`, jamais en dur dans les composants.
- **Couleurs et police** : jetons `@theme` dans `src/app/(frontend)/globals.css`.
- **Cache** : les pages sont mises en cache à la première visite (ISR, 1 h) et invalidées
  automatiquement à chaque modification dans le back-office.
- **Données** : passer par `src/lib/data.ts` (règles d'accès publiques appliquées).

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
