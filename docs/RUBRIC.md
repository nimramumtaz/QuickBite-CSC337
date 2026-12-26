# Rubric evidence

| Area | Evidence | Demonstration | Status |
|---|---|---|---|
| Architecture | apps/api/src/routes, services, domain, repositories | Trace order placement | Partial |
| Tenant model | apps/api/prisma/schema.prisma | Inspect tenant relations and indexes | Partial, no enforced isolation |
| REST and Swagger | apps/api/src/openapi.ts, app.ts | Open /docs and call a demo endpoint | Implemented for demo |
| Real time | apps/api/src/server.ts, order-service.ts | Simulate a delivery and watch tracking | Local browser checked |
| GraphQL | apps/api/src/routes/statistics.ts | View kitchen statistics | Local API test passed |
| Security and identity | No implementation | No demo | Pending |
| Redis and events | apps/api/src/infrastructure | Inspect cache and event consumer logs | Memory mode only verified |
| Frontend | apps/web/app | Browse, checkout, track | Local browser checked |
| Testing and deployment | apps/api/src/*.test.ts, CI workflow | Run npm test and build | API and two E2E flows passed locally |
| Database performance | apps/api/prisma/schema.prisma | Collect real query plans after connecting PostgreSQL | Pending |
