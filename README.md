# QuickBite

A CSC337 food delivery SaaS project. Phase 1 provides a Next.js catalog page, an Express API, shared types, a Prisma data model and CI.

## Architecture

```mermaid
flowchart LR
  Web[Next.js web] --> API[Express API]
  API -. planned .-> PG[(PostgreSQL)]
  API -. planned .-> Redis[(Redis)]
  API -. planned .-> Kafka[Apache Kafka]
  Shared[Shared types] --> API
```

The current catalog uses two fictional in-memory restaurants. The database, cache and broker are planned integrations. No cloud resources have been provisioned.

## Run locally without containers

Install Node.js 22 or newer and npm, then run from this directory.

```sh
npm ci
npm run build -w @quickbite/shared
npm run dev
```

Open http://localhost:3000. The API listens on http://localhost:4000 and exposes /healthz and /api/v1/restaurants.

## Verify

```sh
npm test
npm run typecheck
npm run build
```

## Database

Copy apps/api/.env.example to apps/api/.env and supply a PostgreSQL connection string from your own free Neon project. Run `npm run db:generate`, then `npm run db:push -w @quickbite/api` for the development database only. The schema is preliminary. After pushing the schema, run `npm run db:seed -w @quickbite/api` to populate the development database. The seed has not been verified against a live database.

## Hosting

Vercel Hobby is for personal non-commercial use. Render offers free web services with sleep and usage limits. Neon and Upstash offer capped free plans. Aiven's free Kafka tier is scheduled to retire on 16 January 2027. Check provider terms and limits before creating an account. Do not select paid plans or enter payment details.

Phase 1 web: https://quickbite-web-omega.vercel.app
Phase 1 API: https://quickbite-api-mrz1.onrender.com/healthz
The web project uses API_URL to reach the Render API.

## Provider references

- https://vercel.com/docs/plans/hobby
- https://render.com/docs/free
- https://neon.com/pricing
- https://upstash.com/pricing/redis
- https://aiven.io/free-tier

See docs/PROGRESS.md for verification and remaining work.
