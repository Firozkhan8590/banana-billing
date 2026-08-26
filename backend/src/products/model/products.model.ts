import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductListQueryDto } from '../dto/product-list-query.dto';
import { PaginatedResult } from '../../common/dto/list-query.dto';

@Injectable()
export class ProductsModel {
  private readonly sortableFields = ['name', 'unit', 'defaultRate', 'createdAt'];

  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
  ) {}

  async findAllProducts(query: ProductListQueryDto): Promise<PaginatedResult<Product>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sortOrder = query.sortOrder ?? 'DESC';
    const sortBy = this.sortableFields.includes(query.sortBy ?? '')
      ? (query.sortBy as string)
      : 'createdAt';

    const qb = this.repo.createQueryBuilder('product');

    if (query.search) {
      qb.andWhere('product.name LIKE :search', { search: `%${query.search}%` });
    }

    if (query.unit) {
      qb.andWhere('product.unit = :unit', { unit: query.unit });
    }

    qb.orderBy(`product.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  findProductById(id: number): Promise<Product | null> {
    return this.repo.findOne({ where: { id } });
  }

  findProductByName(name: string): Promise<Product | null> {
    return this.repo.findOne({ where: { name } });
  }

  insertProduct(data: CreateProductDto): Promise<Product> {
    const product = this.repo.create(data);
    return this.repo.save(product);
  }

  async updateProductById(id: number, data: UpdateProductDto): Promise<Product | null> {
    await this.repo.update(id, data);
    return this.findProductById(id);
  }

  async deleteProductById(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  countProducts(): Promise<number> {
    return this.repo.count();
  }
}
