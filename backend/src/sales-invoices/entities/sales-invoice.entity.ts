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

import { SalesInvoiceItem } from './sales-invoice-item.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity('sales_invoices')
export class SalesInvoice {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'invoice_no', unique: true })
  invoiceNo!: string;

  @Column({ name: 'customer_id' })
  customerId!: number;

  @ManyToOne(() => Customer, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer!: Customer;

  @Column({ name: 'invoice_date', type: 'date' })
  invoiceDate!: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalAmount!: number;

  @Column({ name: 'paid_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  paidAmount!: number;

  @Column({
    name: 'payment_mode',
    type: 'enum',
    enum: ['cash', 'upi', 'bank'],
    default: 'cash',
  })
  paymentMode!: 'cash' | 'upi' | 'bank';

  // Generated (STORED) column in MySQL: total_amount - paid_amount.
  // insert:false/update:false = TypeORM never tries to write this column,
  // it only ever reads what MySQL computed.
  @Column({
    name: 'pending_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    insert: false,
    update: false,
  })
  pendingAmount!: number;

  @Column({ name: 'outstanding_payment', type: 'decimal', precision: 10, scale: 2, default: 0 })
  outstandingPayment!: number;

  @Column({ nullable: true })
  notes!: string;

  @OneToMany(() => SalesInvoiceItem, (item) => item.invoice, { cascade: true })
  items!: SalesInvoiceItem[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
