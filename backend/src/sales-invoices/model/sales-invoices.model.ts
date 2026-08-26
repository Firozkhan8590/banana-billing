import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SalesInvoice } from '../entities/sales-invoice.entity';
import { SalesInvoiceItem } from '../entities/sales-invoice-item.entity';
import { CreateSalesInvoiceDto } from '../dto/create-sales-invoice.dto';
import { UpdateSalesInvoiceDto } from '../dto/update-sales-invoice.dto';
import { SalesInvoiceListQueryDto } from '../dto/sales-invoice-list-query.dto';
import { PaginatedResult } from '../../common/dto/list-query.dto';
import { handleDbError } from '../../common/utils/handle-db-error.util';
import { CustomersLibrary } from 'src/customer/library/customers.library';
import { Customer } from 'src/customer/entities/customer.entity';
import { CreateSalesInvoiceItemDto } from '../dto/create-sales-invoice-item.dto';

@Injectable()
export class SalesInvoicesModel {
  private readonly sortableFields = ['invoiceDate', 'totalAmount', 'createdAt'];

  constructor(
    @InjectRepository(SalesInvoice)
    private readonly repo: Repository<SalesInvoice>,
    @InjectDataSource()
    private readonly dataSource: DataSource
  ) { }

  async getMaxSequenceForDate(invoiceDate: string): Promise<number> {
    try {
      const result = await this.repo
        .createQueryBuilder('invoice')
        .select('MAX(CAST(SUBSTRING_INDEX(invoice.invoiceNo, "-", -1) AS UNSIGNED))', 'maxSeq')
        .where('invoice.invoiceDate = :invoiceDate', { invoiceDate })
        .getRawOne();
      return result?.maxSeq ? Number(result.maxSeq) : 0;
    } catch (error) {
      handleDbError(error, 'determining next invoice sequence');
    }
  }

  // Saves the invoice header + all line items together in one transaction:
  // either everything is saved, or nothing is - no invoice ever ends up
  // with half its items missing because something failed partway through.


  async insertInvoiceWithItems(
    invoiceNo: string,
    dto: CreateSalesInvoiceDto,
    totalAmount: number,
    paidAmount: number,
    outstandingPayment: number,
    newCustomerOutstanding: number,
  ): Promise<SalesInvoice> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const invoice = queryRunner.manager.create(SalesInvoice, {
        invoiceNo,
        customerId: dto.customerId,
        invoiceDate: dto.invoiceDate,
        totalAmount,
        paidAmount,
        outstandingPayment,
        paymentMethod: dto.paymentMode ?? null,
        notes: dto.notes,
      });
      const savedInvoice = await queryRunner.manager.save(invoice);

      const items = dto.items.map((item) =>
        queryRunner.manager.create(SalesInvoiceItem, {
          invoiceId: savedInvoice.id,
          productId: item.productId ?? null,
          itemName: item.itemName,
          totalQty: item.totalQty,
          units: item.units,
          stemFactor: item.stemFactor,
          rate: item.rate,
        }),
      );
      await queryRunner.manager.save(items);

      await queryRunner.manager.update(Customer, dto.customerId, {
        outstandingBalance: newCustomerOutstanding,
      });

      await queryRunner.commitTransaction();
      const result = await this.findInvoiceById(savedInvoice.id);
      return result as SalesInvoice;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleDbError(error, 'creating sales invoice');
    } finally {
      await queryRunner.release();
    }
  }


  async findAllInvoices(query: SalesInvoiceListQueryDto): Promise<PaginatedResult<SalesInvoice>> {
    try {
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const sortOrder = query.sortOrder ?? 'DESC';
      const sortBy = this.sortableFields.includes(query.sortBy ?? '')
        ? (query.sortBy as string)
        : 'invoiceDate';

      const qb = this.repo
        .createQueryBuilder('invoice')
        .leftJoinAndSelect('invoice.customer', 'customer')
        .leftJoinAndSelect('invoice.items', 'items');

      if (query.search) {
        qb.andWhere('(invoice.invoiceNo LIKE :search OR customer.name LIKE :search)', {
          search: `%${query.search}%`,
        });
      }

      if (query.customerId) {
        qb.andWhere('invoice.customerId = :customerId', { customerId: query.customerId });
      }

      if (query.dateFrom) {
        qb.andWhere('invoice.invoiceDate >= :dateFrom', { dateFrom: query.dateFrom });
      }

      if (query.dateTo) {
        qb.andWhere('invoice.invoiceDate <= :dateTo', { dateTo: query.dateTo });
      }

      qb.orderBy(`invoice.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await qb.getManyAndCount();

      return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    } catch (error) {
      handleDbError(error, 'fetching sales invoices');
    }
  }

  async findInvoiceById(id: number): Promise<SalesInvoice | null> {
    try {
      return await this.repo.findOne({
        where: { id },
        relations: { customer: true, items: true },
      });
    } catch (error) {
      handleDbError(error, `fetching invoice ${id}`);
    }
  }

  async printInvoice(id: number): Promise<SalesInvoice | null> {
    try {
      return await this.repo.findOne({
        where: { id },
        relations: {
          customer: true,
          items: {
            // product: true,
          },
        },
      });
    } catch (error) {
      handleDbError(error, `printing invoice ${id}`);
    }
  }
  // async updateInvoiceById(
  //   id: number,
  //   dto: UpdateSalesInvoiceDto,
  //   totalAmount: number,
  //   outstandingAdjustment: number,
  // ): Promise<SalesInvoice | null> {
  //   const queryRunner = this.dataSource.createQueryRunner();

  //   await queryRunner.connect();
  //   await queryRunner.startTransaction();

  //   try {
  //     // Update invoice header
  //     await queryRunner.manager.update(
  //       SalesInvoice,
  //       id,
  //       {
  //         customerId: dto.customerId,
  //         invoiceDate: dto.invoiceDate,
  //         totalAmount,
  //         paidAmount: dto.paidAmount ?? 0,
  //         paymentMode: dto.paymentMode as SalesInvoice['paymentMode'],
  //         notes: dto.notes,
  //       },
  //     );

  //     // Delete old invoice items
  //     await queryRunner.manager.delete(SalesInvoiceItem, {
  //       invoiceId: id,
  //     });

  //     // Insert new invoice items
  //     const items = (dto.items ?? []).map((item) =>
  //       queryRunner.manager.create(SalesInvoiceItem, {
  //         invoiceId: id,
  //         productId: item.productId ?? null,
  //         itemName: item.itemName,
  //         totalQty: item.totalQty,
  //         units: item.units,
  //         stemFactor: item.stemFactor,
  //         rate: item.rate,
  //       }),
  //     );

  //     await queryRunner.manager.save(items);

  //     await queryRunner.commitTransaction();

  //     return await this.findInvoiceById(id);
  //   } catch (error) {
  //     await queryRunner.rollbackTransaction();
  //     handleDbError(error, `updating invoice ${id}`);
  //   } finally {
  //     await queryRunner.release();
  //   }
  // }
async updateInvoiceWithItemsAndOutstanding(
  id: number,
  headerData: Record<string, any>,
  items: CreateSalesInvoiceItemDto[] | undefined,
  customerId: number,
  newCustomerOutstanding: number,
): Promise<SalesInvoice> {
  const queryRunner = this.dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    await queryRunner.manager.update(SalesInvoice, id, headerData);

    if (items) {
      // Replace the full item set rather than diffing individual rows -
      // simpler and matches how the frontend resends the whole array on edit.
      await queryRunner.manager.delete(SalesInvoiceItem, { invoiceId: id });

      const newItems = items.map((item) =>
        queryRunner.manager.create(SalesInvoiceItem, {
          invoiceId: id,
          productId: item.productId ?? null,
          itemName: item.itemName,
          totalQty: item.totalQty,
          units: item.units,
          stemFactor: item.stemFactor,
          rate: item.rate,
        }),
      );
      await queryRunner.manager.save(newItems);
    }

    await queryRunner.manager.update(Customer, customerId, {
      outstandingBalance: newCustomerOutstanding,
    });

    await queryRunner.commitTransaction();
    const result = await this.findInvoiceById(id);
    return result as SalesInvoice;
  } catch (error) {
    await queryRunner.rollbackTransaction();
    handleDbError(error, `updating invoice ${id}`);
  } finally {
    await queryRunner.release();
  }
}
  async deleteInvoiceById(id: number): Promise<void> {
    try {
      await this.repo.delete(id); // ON DELETE CASCADE removes the line items too
    } catch (error) {
      handleDbError(error, `deleting invoice ${id}`);
    }
  }

  // Used by the dashboard module - pending from invoices raised today
  async getTodayTotalPending(): Promise<number> {
    try {
      const result = await this.repo
        .createQueryBuilder('invoice')
        .select('COALESCE(SUM(invoice.pendingAmount), 0)', 'total')
        .where('invoice.invoiceDate = CURDATE()')
        .getRawOne();
      return Number(result.total);
    } catch (error) {
      handleDbError(error, "calculating today's pending amount");
    }
  }

  // Alternative for the dashboard - overall outstanding balance, any date
  async getOverallTotalPending(): Promise<number> {
    try {
      const result = await this.repo
        .createQueryBuilder('invoice')
        .select('COALESCE(SUM(invoice.pendingAmount), 0)', 'total')
        .where('invoice.pendingAmount > 0')
        .getRawOne();
      return Number(result.total);
    } catch (error) {
      handleDbError(error, 'calculating overall pending amount');
    }
  }

  // Used by the dashboard "high pending" alert - customers with the
  // biggest outstanding balance, summed across all their invoices,
  // highest first.
  // async getTopPendingCustomers(
  //   limit: number,
  // ): Promise<{ customerId: number; customerName: string; totalPending: number; lastInvoiceDate: string | null }[]> {
  //   try {
  //     const raw = await this.repo
  //       .createQueryBuilder('invoice')
  //       .leftJoin('invoice.customer', 'customer')
  //       .select('invoice.customerId', 'customerId')
  //       .addSelect('customer.name', 'customerName')
  //       .addSelect('SUM(invoice.pendingAmount)', 'totalPending')
  //       .addSelect('MAX(invoice.invoiceDate)', 'lastInvoiceDate')
  //       .addSelect('customer.outstanding_balance', 'outstandingBalance')
  //       .where('invoice.pendingAmount > 0')
  //       .groupBy('invoice.customerId')
  //       .addGroupBy('customer.name')
  //       .orderBy('totalPending', 'DESC')
  //       .limit(limit)
  //       .getRawMany();

  //     return raw.map((row) => ({
  //       customerId: Number(row.customerId),
  //       customerName: row.customerName,
  //       totalPending: Number(row.totalPending),
  //       lastInvoiceDate: row.lastInvoiceDate ? new Date(row.lastInvoiceDate).toISOString().split('T')[0] : null,
  //       outstandingBalance: row.outstandingBalance
  //     }));
  //   } catch (error) {
  //     handleDbError(error, 'fetching top pending customers');
  //   }
  // }

  async getTopPendingCustomers(
  limit: number,
): Promise<
  {
    customerId: number;
    customerName: string;
    totalPending: number;
    lastInvoiceDate: string | null;
    outstandingBalance: number;
  }[]
> {
  try {
    const raw = await this.repo
      .createQueryBuilder('invoice')
      .leftJoin('invoice.customer', 'customer')
      .select('invoice.customerId', 'customerId')
      .addSelect('customer.name', 'customerName')
      .addSelect('MAX(invoice.invoiceDate)', 'lastInvoiceDate')
      .addSelect('customer.outstanding_balance', 'outstandingBalance')
      .where('customer.outstanding_balance > 0')
      .groupBy('invoice.customerId')
      .addGroupBy('customer.name')
      .addGroupBy('customer.outstanding_balance')
      .orderBy('customer.outstanding_balance', 'DESC')
      .limit(limit)
      .getRawMany();

    return raw.map((row) => ({
      customerId: Number(row.customerId),
      customerName: row.customerName,
      totalPending: 0,
      lastInvoiceDate: row.lastInvoiceDate
        ? new Date(row.lastInvoiceDate).toISOString().split('T')[0]
        : null,
      outstandingBalance: Number(row.outstandingBalance),
    }));
  } catch (error) {
    handleDbError(error, 'fetching top outstanding customers');
  }
}
}
