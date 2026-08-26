import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ProductsModel } from '../model/products.model';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductListQueryDto } from '../dto/product-list-query.dto';

@Injectable()
export class ProductsLibrary {
  constructor(private readonly productsModel: ProductsModel) {}

  async createProduct(dto: CreateProductDto) {
    const existing = await this.productsModel.findProductByName(dto.name);
    if (existing) {
      throw new ConflictException(`A product named "${dto.name}" already exists`);
    }
    await this.productsModel.insertProduct(dto);
    return({
      status: "success",
      message: "saved_successfully"
    })
  }

  async getAllProducts(query: ProductListQueryDto) {
    const data = await this.productsModel.findAllProducts(query);
    return({
      status: "success",
      data: data.data,
      total: data.total
    })
  }

  async getProductById(id: number) {
    const product = await this.productsModel.findProductById(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return({
      status: "success",
      data: product
    });
  }

  async updateProduct(id: number, dto: UpdateProductDto) {
    await this.getProductById(id);
    const updation = await this.productsModel.updateProductById(id, dto);
    return({
      status: "success",
      message: "updated_successfully",
      data: updation
    })
  }

  async deleteProduct(id: number) {
    await this.getProductById(id);
    await this.productsModel.deleteProductById(id);
    return ({
      status: "success",
      message: "deleted_successfully"
    })
  }

  async getTotalProductCount() {
    return await this.productsModel.countProducts();
  }
}
