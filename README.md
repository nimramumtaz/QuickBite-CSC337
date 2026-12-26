# QuickBite

QuickBite is a CSC337 food-delivery demonstration for Vehari. Customers can browse 24 dishes across two fictional kitchens, add dishes to a cart, choose a map pin, place a cash-on-delivery order and watch a simulated rider move in real time. The admin and rider workspace previews expose the shared workflow at /admin and /rider. The admin preview includes order totals, order status controls, and menu creation and editing. These previews are public and temporary.

## Live

- [Web application](https://quickbite-web-omega.vercel.app)
- [API health](https://quickbite-api-mrz1.onrender.com/healthz)
- [Swagger UI](https://quickbite-api-mrz1.onrender.com/docs)
- [GitHub repository](https://github.com/nimramumtaz/QuickBite-CSC337)

## Architecture

```mermaid
flowchart LR
  Web[Next.js web] -->|HTTP proxy| API[Express routes]
  API --> Services[Application services]
  Services --> Domain[Order domain]
  Services --> Repos[Demo repositories]
  Services --> Cache[Catalog cache]
  Cache -. optional .-> Redis[(Redis)]
  API <-->|Socket.IO| Web
  Services --> Bus[Event bus]
  Bus -. optional .-> Kafka[Kafka adapter]
  Bus --> Consumer[Invoice and event consumer]
```

The running demo uses in-memory orders and catalog changes. Restarting the API clears them. It is intended for fictional sample data only. Authentication, tenant access enforcement, durable PostgreSQL integration and real GPS are unfinished. The Prisma schema and seed are preliminary.

## Local setup without containers

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run build -w @quickbite/shared
npm run dev
```

Open http://localhost:3000. The API runs on port 4000. Copy the example environment files when you need to override settings.

```sh
npm test
npm run typecheck
npm run build
npm run e2e
```

The end-to-end suite uses an installed Google Chrome browser and starts the local API and web servers on ports 4000 and 3000.

## Demo flow

1. Explore a kitchen and add a dish to the cart.
2. Continue to checkout and select a sample map pin.
3. Place the order and open its tracking view.
4. In Admin workspace, advance its status. In Rider workspace, start a simulated delivery.
5. Return to tracking to see the rider move. A PDF invoice becomes available after delivery.

## Optional integrations

The catalog uses a 60-second memory cache by default. REDIS_URL enables Redis catalog caching and short-lived demo location records. KAFKA_BROKERS selects the Kafka adapter; the default is an in-process event bus. The current Kafka connection has only been built for local broker use and has not been verified against Aiven. Optional Resend email requires RESEND_API_KEY, RESEND_FROM and DEMO_EMAIL_TO. No email is sent without all three.

The Prisma schema can generate a client with `npm run db:generate`. Database persistence is not connected to the running demo. The seed has not been run against a hosted database.

## Hosting and cost

Use Vercel Hobby for non-commercial coursework and Render Free for the API. Render may take around a minute to wake. Neon and Upstash offer capped free plans. Aiven announced retirement of its Kafka free tier on 16 January 2027. Check limits before provisioning. Resend Free lists 3,000 emails per month and 100 per day. Do not select paid plans.

- https://vercel.com/docs/plans/hobby
- https://render.com/docs/free
- https://neon.com/pricing
- https://upstash.com/pricing/redis
- https://aiven.io/free-tier
- https://resend.com/pricing

Food photography sources are listed in docs/PHOTO_CREDITS.md.

Functional test evidence is available in [docs/TEST_REPORT.md](docs/TEST_REPORT.md) and [the visual report](docs/evidence/index.html).

See docs/PROGRESS.md, docs/RUBRIC.md, docs/DEMO.md and docs/VIVA.md for evidence and outstanding work.
