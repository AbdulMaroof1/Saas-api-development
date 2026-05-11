import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { Observable, from, of, switchMap, tap } from 'rxjs';

/**
 * Idempotency for unsafe methods.
 * Client sends `Idempotency-Key: <uuid>`; first response is cached per
 * (tenant, key) and replayed for ~24h to make retries safe.
 */
@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  private readonly TTL_MS = 24 * 60 * 60 * 1000;

  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest();
    const method: string = req.method;
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }

    const key = req.headers['idempotency-key'] as string | undefined;
    const tenantId = req.headers['x-tenant-id'] as string | undefined;
    if (!key || !tenantId) return next.handle();

    const cacheKey = `idem:${tenantId}:${key}`;

    return from(this.cache.get<unknown>(cacheKey)).pipe(
      switchMap((cached) => {
        if (cached !== undefined && cached !== null) return of(cached);
        return next.handle().pipe(
          tap((response) => {
            void this.cache.set(cacheKey, response, this.TTL_MS);
          }),
        );
      }),
    );
  }
}
