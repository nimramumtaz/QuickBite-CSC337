# Progress

## 26 December 2026 — Functional demonstration

Implemented a photographic catalog with 24 dishes, separate admin and rider workspace previews, menu creation and editing, and the responsive catalog, restaurant pages, cart, map-pin checkout, order timeline, kitchen and rider demo views, menu editing, dashboard statistics, Socket.IO simulation, PDF invoices and API documentation.

The API has a layered route/service/domain/repository structure. The current repository stores fictional demo data in memory. Tenant identifiers and composite indexes exist in the preliminary Prisma model. Tenant access enforcement and durable database integration are unfinished.

### Verified locally
- API suite: 8 tests passed, including menu cache invalidation, GraphQL statistics, invoice generation and order placement.
- TypeScript checks and production builds passed.
- Browser checked cart, map checkout, order placement, socket connection and simulation controls.
- Redis, Kafka and Resend hosted integrations have not been exercised. Memory mode is the default.

### Deployment
- GitHub: https://github.com/nimramumtaz/QuickBite-CSC337
- Web: https://quickbite-web-omega.vercel.app
- API: https://quickbite-api-mrz1.onrender.com
- Swagger: https://quickbite-api-mrz1.onrender.com/docs
- Verify the latest deployment before the viva. Render public Git deployments may require a manual deploy.

### Outstanding
- Private accounts, authentication and tenant isolation remain unfinished.
- PostgreSQL persistence, Neon seed verification, real GPS and production-grade rider assignment remain unfinished.
- Hosted Redis, Aiven Kafka and Resend require user-owned accounts and configuration.
- Both Playwright flow assertions passed locally using installed Chrome. The Windows runner required interruption during server teardown. Measured EXPLAIN ANALYZE evidence remains pending.
- Orders, menu changes, invoices and event deduplication are temporary in demo mode.
