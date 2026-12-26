# Rubric evidence

| Specification area | Evidence so far | Demonstration | Status |
|---|---|---|---|
| Enterprise architecture and multi-tenancy | apps/api/src/routes, services, repositories and prisma/schema.prisma | Trace catalog request and inspect model relations | Partial, tenant isolation and measured query plans pending |
| REST, real-time, Swagger, secondary protocol | apps/api/src/app.ts | GET /api/v1/restaurants | Partial, remaining endpoints pending |
| Security and authentication | None | No demonstration yet | Pending |
| Redis and Kafka | Configuration placeholders and architecture diagram in README | No runtime demonstration yet | Pending |
| Next.js frontend | apps/web/app | Open home page | Partial |
| Testing, logging and deployment | apps/api/src/app.test.ts, .github/workflows/ci.yml, render.yaml | Run local tests | Partial, cloud deployment pending |
