import { Injectable } from '@nestjs/common';
import { SuppliersLibrary } from '../library/suppliers.library';
import { CreateSupplierDto } from '../dto/create-supplier.dto';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';
import { ListQueryDto } from '../../common/dto/list-query.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly suppliersLibrary: SuppliersLibrary) {}

  async createSupplier(dto: CreateSupplierDto) {
    return await this.suppliersLibrary.createSupplier(dto);
  }

  async getAllSuppliers(query: ListQueryDto) {
    return await this.suppliersLibrary.getAllSuppliers(query);
  }

  async getSupplierById(id: number) {
    return await this.suppliersLibrary.getSupplierById(id);
  }

  async updateSupplier(id: number, dto: UpdateSupplierDto) {
    return await this.suppliersLibrary.updateSupplier(id, dto);
  }

  async deleteSupplier(id: number) {
    return await this.suppliersLibrary.deleteSupplier(id);
  }
}
