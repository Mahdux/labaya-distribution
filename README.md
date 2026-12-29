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
| `pnpm db:sync` | Aligne la base SQLite sur le code, en une seule transaction (lancé avant `pnpm dev`) |
| `pnpm contenu:v2` | Remplit le back-office avec les contenus d'origine du site V2 (voir plus bas) |
| `pnpm db:repair` | Répare la base de la page d'accueil après une mise à jour interrompue (sauvegarde la base avant toute correction) |
| `pnpm build` / `pnpm start` | Build et serveur de production |
| `pnpm generate:types` | Régénère `src/payload-types.ts` après un changement de collection |
| `pnpm generate:importmap` | Régénère l'import map de l'admin |
| `pnpm test:int` | Tests unitaires et d'intégration (Vitest) |
| `pnpm lint` | ESLint |
| `pnpm test:e2e` | Tests navigateur (Playwright) |

## Mettre la V2 en service dans le back-office

À faire une fois, serveur arrêté :

1. Copier les dossiers `data/` et `media/` (sauvegarde).
2. `pnpm db:sync` : ajoute les nouvelles tables.
3. `pnpm contenu:v2` : crée les pages, produits et recettes (français et arabe), points de vente et photos de la V2.
   Rien de ce qui est déjà saisi n'est remplacé ; la commande peut être relancée.

Tant qu'un champ est vide, le site affiche son texte ou sa photo d'origine (`src/v2/pages`, `src/v2/origine`).

En production, les formulaires sont refusés sans les clés Cloudflare Turnstile
(`NEXT_PUBLIC_TURNSTILE_SITE_KEY` au moment du build, `TURNSTILE_SECRET_KEY` au démarrage).

### V1

La V1 (`src/app/(frontend)`) est débranchée : ses adresses mènent à la page V2 correspondante.
Pour la rebrancher : `V1_DEBRANCHEE = false` dans `src/v2/adresses.ts`.

## Image Docker

L'adresse publique est figée dans les pages pendant le build ; sans elle, le build s'arrête.

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://votre-domaine.tn \
  --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=votre-cle -t labaya .
```

## Mise en ligne

Le serveur (Ubuntu, Docker, dossier `/srv/labaya`) suit la branche `main` de GitHub : chaque minute, il
regarde s'il y a un nouveau commit, construit le site, met la base à jour (`db:sync`) et le remplace.
**Fusionner une PR dans `main` suffit donc à mettre le site à jour.** Si la construction ou le démarrage
échoue, la version précédente reste en ligne.

| Fichier | Rôle |
|---|---|
| `deploy/compose.yml` | Site + Caddy (HTTPS automatique), et `outils` pour les commandes sur la base |
| `deploy/mettre-a-jour.sh` | Publie `main` (`--force` pour reconstruire, après un changement de `.env` par exemple) |
| `deploy/sauvegarde.sh` | Base + photos, chaque nuit et avant chaque publication, 14 copies gardées |
| `deploy/installer.sh` | Installe les deux tâches automatiques |

Sur le serveur, hors du dépôt : `.env` (les variables de `.env.example`, plus `DOMAINE` et `ADRESSE_IP`),
`data/`, `media/` et `sauvegardes/`.

```bash
journalctl -u labaya-maj -n 50                      # dernière publication
/srv/labaya/code/deploy/mettre-a-jour.sh --force    # reconstruire maintenant
```

Le contenu saisi dans le back-office en ligne reste sur le serveur : il ne passe pas par GitHub.

## Structure

```
src/
  v2/                        Site V2 : pages et champs du back-office, contenus d'origine, lecture
  app/(labaya-v2)/           Site V2 : pages, composants et styles
  app/(frontend)/[locale]/   V1 débranchée : pages publiques FR/AR (accueil, produits, catégories, recettes,
                             espace pro, à propos, contact, 404)
  app/(frontend)/forms/      Endpoints POST /forms/quote, partnership, contact, newsletter
  app/(payload)/             Back-office et API Payload (généré)
  app/sitemap.ts, robots.ts  SEO
  components/layout/         En-tête, pied de page, logo, sélecteur de langue
  components/catalog/        Cartes produit / recette
  components/forms/          Formulaires devis et partenariat (react-hook-form + Zod)
  components/ui/             Briques de mise en page
  i18n/                      Routage next-intl, langue de la requête
  messages/                  Textes de l'interface (fr.json, ar.json)
  proxy.ts                   Adresses de la V1 → V2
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
| Éditeur média | Pages du site, produits, catégories, recettes, points de vente, médias, réglages |
| Commercial | Demandes de devis et de partenariat, messages de contact, newsletter |

Le public lit uniquement le contenu publié. Il ne peut pas créer de devis via l'API :
les demandes passent uniquement par les endpoints `/forms/*` (validation, honeypot,
Turnstile, 5 envois max par IP toutes les 10 minutes).

## Langues

Le contenu est localisé (`fr` par défaut, `ar` en RTL). Créez toujours un contenu
en français d'abord : le slug d'URL est généré depuis le titre français.
