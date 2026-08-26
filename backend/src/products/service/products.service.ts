import { Injectable } from '@nestjs/common';
import { ProductsLibrary } from '../library/products.library';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductListQueryDto } from '../dto/product-list-query.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly productsLibrary: ProductsLibrary) {}

  async createProduct(dto: CreateProductDto) {
    return await this.productsLibrary.createProduct(dto);
  }

  async getAllProducts(query: ProductListQueryDto) {
    return await this.productsLibrary.getAllProducts(query);
  }

  async getProductById(id: number) {
    return await this.productsLibrary.getProductById(id);
  }

  async updateProduct(id: number, dto: UpdateProductDto) {
    return await this.productsLibrary.updateProduct(id, dto);
  }

  async deleteProduct(id: number) {
    return await this.productsLibrary.deleteProduct(id);
  }
}
