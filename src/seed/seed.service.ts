import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';

export type SeedOptions = {
  tenantSlug?: string;
  tenantName?: string;
  userEmail?: string;
  userPassword?: string;
  productCount?: number;
};

/**
 * Generates raw SQL INSERT statements so you can seed Postgres without running the app,
 * or paste into psql / CI fixtures.
 */
@Injectable()
export class SeedService {
  async buildSql(opts: SeedOptions = {}): Promise<{ sql: string; meta: Record<string, string> }> {
    const tenantId = randomUUID();
    const userId = randomUUID();
    const slug = opts.tenantSlug ?? 'demo-tenant';
    const name = opts.tenantName ?? 'Demo Tenant';
    const email = opts.userEmail ?? 'admin@demo.local';
    const password = opts.userPassword ?? 'password123';
    const productCount = Math.min(50, Math.max(1, opts.productCount ?? 5));

    const passwordHash = await bcrypt.hash(password, 10);

    const lines: string[] = [
      '-- Generated seed SQL — run against database `saas`',
      'BEGIN;',
      ``,
      `INSERT INTO tenants (id, slug, name, plan, created_at)`,
      `VALUES ('${tenantId}', '${slug}', '${name.replace(/'/g, "''")}', 'standard', NOW());`,
      ``,
      `INSERT INTO users (id, tenant_id, email, password_hash, role, created_at)`,
      `VALUES ('${userId}', '${tenantId}', '${email}', '${passwordHash}', 'admin', NOW());`,
      ``,
    ];

    for (let i = 0; i < productCount; i++) {
      const pid = randomUUID();
      const sku = `SKU-${String(i + 1).padStart(4, '0')}`;
      lines.push(
        `INSERT INTO products (id, tenant_id, sku, name, description, price_cents, status, created_at, updated_at)`,
        `VALUES ('${pid}', '${tenantId}', '${sku}', 'Product ${i + 1}', 'Seeded product', ${(i + 1) * 100}, 'active', NOW(), NOW());`,
        ``,
      );
    }

    lines.push('COMMIT;');

    return {
      sql: lines.join('\n'),
      meta: {
        tenantId,
        userId,
        loginEmail: email,
        loginPassword: password,
        note: 'Use tenant id as x-tenant-id and POST /v1/auth/login with these credentials.',
      },
    };
  }
}
