import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { ListQueryDto, PaginatedResult } from '../../common/dto/list-query.dto';
import { handleDbError } from '../../common/utils/handle-db-error.util';

// DB READ/WRITE MODEL
// This layer ONLY talks to the database via TypeORM. No validation,
// no business rules, no "what should happen" logic - that all lives
// in customers.library.ts. This file just knows how to fetch/save rows.
@Injectable()
export class CustomersModel {
  private readonly sortableFields = ['name', 'phoneNumber', 'createdAt'];

  constructor(
    @InjectRepository(Customer)
    private readonly repo: Repository<Customer>,
  ) {}

  async findAllCustomers(query: ListQueryDto): Promise<PaginatedResult<Customer>> {
    try {
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const sortOrder = query.sortOrder ?? 'DESC';
      const sortBy = this.sortableFields.includes(query.sortBy ?? '')
        ? (query.sortBy as string)
        : 'createdAt';

      const qb = this.repo.createQueryBuilder('customer');

      if (query.search) {
        qb.andWhere(
          '(customer.name LIKE :search OR customer.phoneNumber LIKE :search OR customer.email LIKE :search)',
          { search: `%${query.search}%` },
        );
      }

      qb.orderBy(`customer.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await qb.getManyAndCount();
      const totalPages = Math.ceil(total / limit);

      return { data, total, page, limit, totalPages };
    } catch (error) {
      handleDbError(error, 'fetching customers');
    }
  }

  async findCustomerById(id: number): Promise<Customer | null> {
    try {
      return await this.repo.findOne({ where: { id } });
    } catch (error) {
      handleDbError(error, `fetching customer ${id}`);
    }
  }

  async findCustomerByPhone(phoneNumber: string): Promise<Customer | null> {
    try {
      return await this.repo.findOne({ where: { phoneNumber } });
    } catch (error) {
      handleDbError(error, 'checking phone number');
    }
  }

  async insertCustomer(data: CreateCustomerDto): Promise<Customer> {
    try {
      const customer = this.repo.create(data);
      return await this.repo.save(customer);
    } catch (error) {
      handleDbError(error, 'creating customer');
    }
  }

  async updateCustomerById(id: number, data: UpdateCustomerDto): Promise<Customer | null> {
    try {
      await this.repo.update(id, data);
      return await this.findCustomerById(id);
    } catch (error) {
      handleDbError(error, `updating customer ${id}`);
    }
  }

  async deleteCustomerById(id: number): Promise<void> {
    try {
      await this.repo.delete(id);
    } catch (error) {
      handleDbError(error, `deleting customer ${id}`);
    }
  }

  async countCustomers(): Promise<number> {
    try {
      return await this.repo.count();
    } catch (error) {
      handleDbError(error, 'counting customers');
    }
  }

  async updateOutstandingBalance(
    id: number,
    outstandingBalance: number,
  ): Promise<void> {
    try {
      await this.repo.update(id, {
        outstandingBalance,
      });
    } catch (error) {
      handleDbError(
        error,
        `updating outstanding balance for customer ${id}`,
      );
    }
  }
}