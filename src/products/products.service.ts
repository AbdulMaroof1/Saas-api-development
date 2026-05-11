import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { Page, PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class ProductsService {
  private readonly LIST_TTL_MS = 30_000;
  private readonly ITEM_TTL_MS = 60_000;

  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  private async listKey(tenantId: string, p: PaginationDto) {
    const ver = await this.getListVersion(tenantId);
    return `products:list:${tenantId}:v${ver}:${p.limit}:${p.cursor ?? 'start'}`;
  }

  private async getListVersion(tenantId: string): Promise<number> {
    return (await this.cache.get<number>(`products:ver:${tenantId}`)) ?? 0;
  }

  private async bumpListVersion(tenantId: string): Promise<void> {
    const v = (await this.getListVersion(tenantId)) + 1;
    await this.cache.set(`products:ver:${tenantId}`, v);
  }
  private itemKey(tenantId: string, id: string) {
    return `products:item:${tenantId}:${id}`;
  }

  async list(tenantId: string, p: PaginationDto): Promise<Page<Product>> {
    const key = await this.listKey(tenantId, p);
    const cached = await this.cache.get<Page<Product>>(key);
    if (cached) return cached;

    const qb = this.repo
      .createQueryBuilder('p')
      .where('p.tenantId = :tenantId', { tenantId })
      .orderBy('p.createdAt', 'DESC')
      .addOrderBy('p.id', 'DESC')
      .take(p.limit + 1);

    if (p.cursor) {
      const anchor = await this.repo.findOne({ where: { id: p.cursor, tenantId } });
      if (anchor) {
        qb.andWhere('(p.createdAt, p.id) < (:ca, :cid)', {
          ca: anchor.createdAt,
          cid: anchor.id,
        });
      }
    }

    const rows = await qb.getMany();
    const hasMore = rows.length > p.limit;
    const data = hasMore ? rows.slice(0, p.limit) : rows;
    const page: Page<Product> = {
      data,
      nextCursor: hasMore ? data[data.length - 1].id : null,
      count: data.length,
    };

    await this.cache.set(key, page, this.LIST_TTL_MS);
    return page;
  }

  async findOne(tenantId: string, id: string): Promise<Product> {
    const key = this.itemKey(tenantId, id);
    const cached = await this.cache.get<Product>(key);
    if (cached) return cached;

    const product = await this.repo.findOne({ where: { id, tenantId } });
    if (!product) throw new NotFoundException('Product not found');

    await this.cache.set(key, product, this.ITEM_TTL_MS);
    return product;
  }

  async create(tenantId: string, dto: CreateProductDto): Promise<Product> {
    const entity = this.repo.create({
      ...dto,
      tenantId,
      priceCents: String(dto.priceCents),
      status: dto.status ?? 'active',
    });
    const saved = await this.repo.save(entity);
    await this.bumpListVersion(tenantId);
    return saved;
  }

  async update(tenantId: string, id: string, dto: UpdateProductDto): Promise<Product> {
    const existing = await this.findOne(tenantId, id);
    Object.assign(existing, dto, {
      priceCents: dto.priceCents !== undefined ? String(dto.priceCents) : existing.priceCents,
    });
    const saved = await this.repo.save(existing);
    await Promise.all([this.cache.del(this.itemKey(tenantId, id)), this.bumpListVersion(tenantId)]);
    return saved;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const existing = await this.findOne(tenantId, id);
    await this.repo.remove(existing);
    await Promise.all([this.cache.del(this.itemKey(tenantId, id)), this.bumpListVersion(tenantId)]);
  }
}
