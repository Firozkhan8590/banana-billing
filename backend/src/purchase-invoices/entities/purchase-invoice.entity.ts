import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Supplier } from '../../suppliers/entities/supplier.entity';
import { PurchaseInvoiceItem } from './purchase-invoice-item.entity';

@Entity('purchase_invoices')
export class PurchaseInvoice {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'invoice_no', unique: true })
  invoiceNo!: string;

  @Column({ name: 'supplier_id' })
  supplierId!: number;

  @ManyToOne(() => Supplier, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'supplier_id' })
  supplier!: Supplier;

  @Column({ name: 'invoice_date', type: 'date' })
  invoiceDate!: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalAmount!: number;

  @Column({ name: 'paid_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  paidAmount!: number;

  @Column({
  name: 'outstanding_payment',
  type: 'decimal',
  precision: 10,
  scale: 2,
  default: 0,
})
outstandingPayment!: number;

  @Column({ name: 'payment_method', type: 'varchar', length: 20, nullable: true })
  paymentMethod!: string | null;

  // Generated (STORED) column in MySQL: total_amount - paid_amount
  @Column({
    name: 'pending_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    insert: false,
    update: false,
  })
  pendingAmount!: number;

  @Column({ nullable: true })
  notes!: string;

  @OneToMany(() => PurchaseInvoiceItem, (item) => item.invoice, { cascade: true })
  items!: PurchaseInvoiceItem[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
