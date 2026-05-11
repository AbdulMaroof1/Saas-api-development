import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  findByEmail(tenantId: string, email: string) {
    return this.repo.findOne({ where: { tenantId, email } });
  }

  async create(tenantId: string, email: string, password: string, role = 'member') {
    const passwordHash = await bcrypt.hash(password, 10);
    return this.repo.save(this.repo.create({ tenantId, email, passwordHash, role }));
  }

  list(tenantId: string) {
    return this.repo.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }
}
