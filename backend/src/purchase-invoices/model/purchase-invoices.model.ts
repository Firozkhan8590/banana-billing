import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PurchaseInvoice } from '../entities/purchase-invoice.entity';
import { PurchaseInvoiceItem } from '../entities/purchase-invoice-item.entity';
import { CreatePurchaseInvoiceDto } from '../dto/create-purchase-invoice.dto';
import { UpdatePurchaseInvoiceDto } from '../dto/update-purchase-invoice.dto';
import { PurchaseInvoiceListQueryDto } from '../dto/purchase-invoice-list-query.dto';
import { PaginatedResult } from '../../common/dto/list-query.dto';
import { handleDbError } from '../../common/utils/handle-db-error.util';
import { Supplier } from 'src/suppliers/entities/supplier.entity';
import { CreatePurchaseInvoiceItemDto } from '../dto/create-purchase-invoice-item.dto';

@Injectable()
export class PurchaseInvoicesModel {
  private readonly sortableFields = ['invoiceDate', 'totalAmount', 'createdAt'];

  constructor(
    @InjectRepository(PurchaseInvoice)
    private readonly repo: Repository<PurchaseInvoice>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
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

  async insertInvoiceWithItems(
    invoiceNo: string,
    dto: CreatePurchaseInvoiceDto,
    totalAmount: number,
    paidAmount: number,
    outstandingPayment: number,
    newSupplierOutstanding: number,
  ): Promise<PurchaseInvoice> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const invoice = queryRunner.manager.create(PurchaseInvoice, {
        invoiceNo,
        supplierId: dto.supplierId,
        invoiceDate: dto.invoiceDate,
        totalAmount,
        paidAmount,
        outstandingPayment,
        paymentMethod: dto.paymentMethod ?? null,
        notes: dto.notes,
      });

      const savedInvoice = await queryRunner.manager.save(invoice);

      const items = (dto.items ?? []).map((item) =>
        queryRunner.manager.create(PurchaseInvoiceItem, {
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

      await queryRunner.manager.update(
        Supplier,
        dto.supplierId,
        {
          outstandingBalance: newSupplierOutstanding,
        },
      );

      await queryRunner.commitTransaction();

      const result = await this.findInvoiceById(savedInvoice.id);

      return result as PurchaseInvoice;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleDbError(error, 'creating purchase invoice');
    } finally {
      await queryRunner.release();
    }
  }

  async findAllInvoices(
    query: PurchaseInvoiceListQueryDto,
  ): Promise<PaginatedResult<PurchaseInvoice>> {
    try {
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const sortOrder = query.sortOrder ?? 'DESC';
      const sortBy = this.sortableFields.includes(query.sortBy ?? '')
        ? (query.sortBy as string)
        : 'invoiceDate';

      const qb = this.repo
        .createQueryBuilder('invoice')
        .leftJoinAndSelect('invoice.supplier', 'supplier')
        .leftJoinAndSelect('invoice.items', 'items');

      if (query.search) {
        qb.andWhere('(invoice.invoiceNo LIKE :search OR supplier.name LIKE :search)', {
          search: `%${query.search}%`,
        });
      }

      if (query.supplierId) {
        qb.andWhere('invoice.supplierId = :supplierId', { supplierId: query.supplierId });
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
      handleDbError(error, 'fetching purchase invoices');
    }
  }

  async findInvoiceById(id: number): Promise<PurchaseInvoice | null> {
    try {
      return await this.repo.findOne({
        where: { id },
        relations: { supplier: true, items: true },
      });
    } catch (error) {
      handleDbError(error, `fetching purchase invoice ${id}`);
    }
  }

  async updateInvoiceById(
    id: number,
    data: UpdatePurchaseInvoiceDto,
  ): Promise<PurchaseInvoice | null> {
    try {
      await this.repo.update(id, data);
      return await this.findInvoiceById(id);
    } catch (error) {
      handleDbError(error, `updating purchase invoice ${id}`);
    }
  }

 

async updateInvoiceWithItemsAndOutstanding(
  id: number,
  headerData: Record<string, any>,
  items: CreatePurchaseInvoiceItemDto[] | undefined,
  supplierId: number,
  newSupplierOutstanding: number,
): Promise<PurchaseInvoice> {
  const queryRunner = this.dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    await queryRunner.manager.update(PurchaseInvoice, id, headerData);

    if (items) {
      await queryRunner.manager.delete(PurchaseInvoiceItem, { invoiceId: id });

      const newItems = items.map((item) =>
        queryRunner.manager.create(PurchaseInvoiceItem, {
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

    await queryRunner.manager.update(Supplier, supplierId, {
      outstandingBalance: newSupplierOutstanding,
    });

    await queryRunner.commitTransaction();
    const result = await this.findInvoiceById(id);
    return result as PurchaseInvoice;
  } catch (error) {
    await queryRunner.rollbackTransaction();
    handleDbError(error, `updating purchase invoice ${id}`);
  } finally {
    await queryRunner.release();
  }
}

  async deleteInvoiceById(id: number): Promise<void> {
    try {
      await this.repo.delete(id);
    } catch (error) {
      handleDbError(error, `deleting purchase invoice ${id}`);
    }
  }

  // Used by the dashboard module - "Purchase Today"
  async getTodayTotalPurchase(): Promise<number> {
    try {
      const result = await this.repo
        .createQueryBuilder('invoice')
        .select('COALESCE(SUM(invoice.totalAmount), 0)', 'total')
        .where('invoice.invoiceDate = CURDATE()')
        .getRawOne();
      return Number(result.total);
    } catch (error) {
      handleDbError(error, "calculating today's total purchase");
    }
  }

  // Used by the dashboard module - "Supplier Due"
  async getOverallTotalPending(): Promise<number> {
    try {
      const result = await this.repo
        .createQueryBuilder('invoice')
        .select('COALESCE(SUM(invoice.pendingAmount), 0)', 'total')
        .where('invoice.pendingAmount > 0')
        .getRawOne();
      return Number(result.total);
    } catch (error) {
      handleDbError(error, 'calculating overall supplier pending amount');
    }
  }
}
