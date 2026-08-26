import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { SalesInvoice } from './sales-invoice.entity';

@Entity('sales_invoice_items')
export class SalesInvoiceItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'invoice_id' })
  invoiceId!: number;

  @ManyToOne(() => SalesInvoice, (invoice) => invoice.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'invoice_id' })
  invoice!: SalesInvoice;

  @Column({ name: 'product_id', type: 'int', nullable: true })
  productId!: number | null;

  @Column({ name: 'item_name' })
  itemName!: string;

  // Gross weight as weighed, in kg (e.g. 100)
  @Column({ name: 'total_qty', type: 'decimal', precision: 10, scale: 2 })
  totalQty!: number;

  // Number of stems/bunches in this line (e.g. 20)
  @Column({ type: 'int', default: 0 })
  units!: number;

  // Deduction weight per stem, from the dropdown: 0, 1, 1.5, 2, 2.5, 3
  @Column({ name: 'stem_factor', type: 'decimal', precision: 3, scale: 1, default: 0 })
  stemFactor!: number;

  // --- Everything below is DB-generated (STORED) - never written by the app ---

  @Column({
    name: 'deduction_qty',
    type: 'decimal',
    precision: 10,
    scale: 2,
    insert: false,
    update: false,
  })
  deductionQty!: number; // units * stem_factor

  @Column({
    name: 'net_qty',
    type: 'decimal',
    precision: 10,
    scale: 2,
    insert: false,
    update: false,
  })
  netQty!: number; // total_qty - deduction_qty

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  rate!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, insert: false, update: false })
  amount!: number; // net_qty * rate
}
