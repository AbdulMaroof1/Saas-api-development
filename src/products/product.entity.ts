import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Composite indexes modeled after typical SaaS access patterns:
 *   - List by tenant + status ordered by created_at DESC
 *   - Lookup by tenant + sku
 */
@Entity('products')
@Index('ix_products_tenant_status_created', ['tenantId', 'status', 'createdAt'])
@Index('uq_products_tenant_sku', ['tenantId', 'sku'], { unique: true })
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id' })
  tenantId!: string;

  @Column()
  sku!: string;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'price_cents', type: 'numeric', precision: 12, scale: 2, default: 0 })
  priceCents!: string;

  @Column({ name: 'status', default: 'active' })
  status!: 'active' | 'archived' | 'draft';

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
