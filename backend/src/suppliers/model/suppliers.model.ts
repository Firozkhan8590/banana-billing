import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Supplier } from '../entities/supplier.entity';
import { CreateSupplierDto } from '../dto/create-supplier.dto';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';
import { ListQueryDto, PaginatedResult } from '../../common/dto/list-query.dto';

@Injectable()
export class SuppliersModel {
  private readonly sortableFields = ['name', 'phoneNumber', 'createdAt'];

  constructor(
    @InjectRepository(Supplier)
    private readonly repo: Repository<Supplier>,
  ) {}

  async findAllSuppliers(query: ListQueryDto): Promise<PaginatedResult<Supplier>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sortOrder = query.sortOrder ?? 'DESC';
    const sortBy = this.sortableFields.includes(query.sortBy ?? '')
      ? (query.sortBy as string)
      : 'createdAt';

    const qb = this.repo.createQueryBuilder('supplier');

    if (query.search) {
      qb.andWhere(
        '(supplier.name LIKE :search OR supplier.phoneNumber LIKE :search OR supplier.email LIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy(`supplier.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  findSupplierById(id: number): Promise<Supplier | null> {
    return this.repo.findOne({ where: { id } });
  }

  findSupplierByPhone(phoneNumber: string): Promise<Supplier | null> {
    return this.repo.findOne({ where: { phoneNumber } });
  }

  insertSupplier(data: CreateSupplierDto): Promise<Supplier> {
    const supplier = this.repo.create(data);
    return this.repo.save(supplier);
  }

  async updateSupplierById(id: number, data: UpdateSupplierDto): Promise<Supplier | null> {
    await this.repo.update(id, data);
    return this.findSupplierById(id);
  }

  async deleteSupplierById(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  countSuppliers(): Promise<number> {
    return this.repo.count();
  }
}
