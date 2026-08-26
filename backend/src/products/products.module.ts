import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductsController } from './controller/products.controller';
import { ProductsService } from './service/products.service';
import { ProductsLibrary } from './library/products.library';
import { ProductsModel } from './model/products.model';

@Module({
  imports: [TypeOrmModule.forFeature([Product])],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsLibrary, ProductsModel],
  exports: [ProductsLibrary],
})
export class ProductsModule {}
