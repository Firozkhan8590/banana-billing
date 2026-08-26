import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { SuppliersModel } from '../model/suppliers.model';
import { CreateSupplierDto } from '../dto/create-supplier.dto';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';
import { ListQueryDto } from '../../common/dto/list-query.dto';

@Injectable()
export class SuppliersLibrary {
  constructor(private readonly suppliersModel: SuppliersModel) {}

  async createSupplier(dto: CreateSupplierDto) {
    const existing = await this.suppliersModel.findSupplierByPhone(dto.phoneNumber);
    if (existing) {
      throw new ConflictException(
        `A supplier with phone number ${dto.phoneNumber} already exists`,
      );
    }
    await this.suppliersModel.insertSupplier(dto);
    return({
      status: "success",
      message: "saved_successfully"
    })
  }

  async getAllSuppliers(query: ListQueryDto) {
    const data = await this.suppliersModel.findAllSuppliers(query);
    return({
      status: "success",
      data: data.data,
      total: data.total
    })
  }

  async getSupplierById(id: number) {
    const supplier = await this.suppliersModel.findSupplierById(id);
    if (!supplier) {
      throw new NotFoundException(`Supplier ${id} not found`);
    }
    return({
      status: "success",
      data: supplier
    })
  }

  async updateSupplier(id: number, dto: UpdateSupplierDto) {
    await this.getSupplierById(id);
    await this.suppliersModel.updateSupplierById(id, dto);
    return({
      status: "success",
      message: "updated_successfully"
    })
  }

  async deleteSupplier(id: number) {
    await this.getSupplierById(id);
    await this.suppliersModel.deleteSupplierById(id);
    return({
      status:"success",
      data: "deleted_successfully"
    })
  }

  // Used by the dashboard module for "total suppliers"
  getTotalSupplierCount() {
    return this.suppliersModel.countSuppliers();
  }
}
