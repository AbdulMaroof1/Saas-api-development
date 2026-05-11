-- Optional follow-up after tables exist (run manually or via migration).
-- Example: enable Row Level Security on tenant-scoped tables when using a shared DB.

-- ALTER TABLE products ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_isolation ON products
--   USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- Example monthly partition for report_rows (conceptual; adjust to your migration flow):
-- CREATE TABLE report_rows_2026_01 PARTITION OF report_rows
--   FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
