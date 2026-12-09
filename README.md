# HIMAL-00 Commerce

Online store for a Nepal streetwear brand. Prices in NPR (VAT-inclusive, 13%),
payments through eSewa, Khalti and cash on delivery. "HIMAL-00" is a
placeholder brand name until the real one is supplied.

| App | Path | What it is | Dev URL |
| --- | --- | --- | --- |
| Backend | `apps/backend` | Medusa 2 commerce engine and admin dashboard | http://localhost:9000 (admin at `/app`) |
| CMS | `apps/cms` | Payload CMS for editorial content (lookbooks, pages, banners) | http://localhost:3000/admin |
| Storefront | `apps/storefront` | Next.js shop customers use | http://localhost:8000 |

## Requirements

- Node.js 24 (or 22.23.5+)
- pnpm 10 (`corepack enable` picks the version pinned in `package.json`)
- Docker Desktop, for Postgres, Redis and optional S3 storage

## First-time setup

```bash
pnpm install

# 1. Infrastructure: Postgres on 5433, Redis on 6379
docker compose up -d
# Optional S3-compatible media storage (SeaweedFS on 9100)
docker compose --profile storage up -d

# 2. Environment files
cp apps/backend/.env.template apps/backend/.env
cp apps/cms/.env.example apps/cms/.env
# Fill JWT_SECRET, COOKIE_SECRET, AUTH_MFA_ENCRYPTION_KEY (backend) and
# PAYLOAD_SECRET (CMS). Generate each with:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 3. Databases. The first backend migration also seeds the Nepal region,
#    sales channel, stock location and launch categories.
cd apps/backend && pnpm exec medusa db:migrate && cd ../..
cd apps/cms && pnpm run db:migrate && cd ../..

# 4. First admin user (becomes super administrator)
cd apps/backend
pnpm exec medusa user -e you@example.com -p <password>
pnpm exec medusa exec ./src/scripts/assign-super-admin.ts you@example.com
cd ../..

# 5. Storefront environment. Copy the "Web storefront" publishable key from
#    Medusa admin > Settings > Publishable API keys into
#    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY.
cp apps/storefront/.env.template apps/storefront/.env.local

# 6. Optional: placeholder products to develop against (never in production)
cd apps/backend && pnpm exec medusa exec ./src/scripts/seed-dev-catalogue.ts && cd ../..
```

The Postgres container creates three databases on first start: `commerce`
(Medusa), `commerce_cms` (Payload) and `commerce_test` (integration tests).
Port 5433 is used so it does not clash with a natively installed Postgres on 5432.

## Daily development

```bash
docker compose up -d
pnpm run backend:dev                    # Medusa on :9000
cd apps/cms && pnpm dev                 # Payload on :3000
pnpm run storefront:dev                 # storefront on :8000 (needs the backend)
```

On a machine with limited memory, run one dev server at a time.

## Checks

These are what CI runs on every push and pull request (`.github/workflows/ci.yml`):

```bash
pnpm run lint
pnpm run typecheck
cd apps/backend && pnpm run test:unit
cd apps/backend && pnpm run build
```

## Media storage

With `S3_BUCKET` empty, uploads go to local disk (`apps/backend/static`,
`apps/cms/media`). To use the local SeaweedFS bucket instead, start the
`storage` profile and fill in the commented S3 values in each `.env` file.
Production uses Cloudflare R2 with the same variables.

## Staff roles and audit trail

Medusa's built-in RBAC and audit modules require a paid licence, so this
project ships its own (`apps/backend/src/modules/staff-access` and
`audit-trail`). Roles are assigned in the admin under **Settings > Staff
roles**; every admin write is recorded under **Settings > Audit trail**.

## Project layout and conventions

- `apps/backend/src`: Medusa code (`api/` routes, `modules/`, `workflows/`, `admin/` dashboard extensions)
- `apps/cms/src`: Payload collections, globals and migrations
- `infra/`: Docker init scripts and storage config

Code style: no semicolons, double quotes, 2-space indent, kebab-case file
names. Backend code must pass `pnpm run lint` (Medusa's ESLint rules).

## Roadmap

1. Discovery and research (done)
2. UX and creative direction (done)
3. Foundation: monorepo, Docker dev environment, Medusa, Payload, data model, roles, CI (done)
4. Storefront (in progress)
5. Commerce integration: checkout, eSewa, Khalti, COD, shipping, notifications
6. Optimisation and testing: SEO, accessibility, security, performance, end-to-end tests
7. Production: hosting, domain, live payment keys, monitoring, backups, launch

## Licence

MIT, see [LICENSE](./LICENSE).
