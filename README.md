# SaaS API (NestJS reference)

Senior-style patterns in one codebase: **REST + OpenAPI (`/v1`)**, **JWT auth**, **multi-tenant data** (`tenant_id` + indexes), **Redis** cache-aside + idempotency + rate limits, **BullMQ** for heavy async work, **cursor pagination**, **health** checks, and a **`/v1/seed/sql`** endpoint that returns **SQL INSERTs** for local testing.

## Prerequisites

- Node 20+
- Docker (for Postgres + Redis)

## Run locally

```bash
cd saas-api
cp .env.example .env
docker compose up -d
npm install
npm run start:dev
```

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/docs`
- Seed SQL: `GET http://localhost:3000/v1/seed/sql?productCount=5`

Apply generated SQL with `psql` or a GUI, then:

1. `POST /v1/tenants` to create a tenant (or use seeded tenant id from SQL meta).
2. `POST /v1/auth/login` with headers `x-tenant-id: <tenant uuid>` and body `{ "email", "password" }`.
3. Call `/v1/products` with `Authorization: Bearer <token>`.

Optional Row Level Security / partitioning notes: `database/rls-notes.sql`.

## Project layout

| Path | Role |
|------|------|
| `src/auth` | JWT login |
| `src/products` | CRUD + cache + composite indexes |
| `src/reports` | BullMQ `heavy` queue + `parse-xml` job |
| `src/seed` | SQL generator for fixtures |
| `src/health` | DB ping via Terminus |
