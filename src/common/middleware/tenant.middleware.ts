import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { tenantStorage } from '../context/tenant-context';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    const tenantId = (req.headers['x-tenant-id'] as string) ?? '';
    const userId = (req.headers['x-user-id'] as string) ?? undefined;

    if (!tenantId) {
      return next();
    }

    tenantStorage.run({ tenantId, userId }, () => next());
  }
}
