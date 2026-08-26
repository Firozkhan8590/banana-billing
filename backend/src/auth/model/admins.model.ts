import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin } from '../entities/admin.entity';

// DB READ MODEL
// Only job: fetch the admin row. No password checking, no token logic -
// that's business logic and lives in auth.library.ts.
@Injectable()
export class AdminsModel {
  constructor(
    @InjectRepository(Admin)
    private readonly repo: Repository<Admin>,
  ) {}

  findByUsername(username: string): Promise<Admin | null> {
    return this.repo.findOne({ where: { username } });
  }
}
