-- Runs once on first Postgres container init (before the app).
-- Tables are created by TypeORM synchronize in dev; see database/rls-notes.sql for RLS / partitioning ideas.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
