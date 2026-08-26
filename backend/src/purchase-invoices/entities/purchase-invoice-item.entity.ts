import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { PurchaseInvoice } from './purchase-invoice.entity';

@Entity('purchase_invoice_items')
export class PurchaseInvoiceItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'invoice_id' })
  invoiceId!: number;

  @ManyToOne(() => PurchaseInvoice, (invoice) => invoice.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'invoice_id' })
  invoice!: PurchaseInvoice;

  @Column({ name: 'product_id', type: 'int', nullable: true })
  productId!: number | null;

  @Column({ name: 'item_name' })
  itemName!: string;

  @Column({ name: 'total_qty', type: 'decimal', precision: 10, scale: 2 })
  totalQty!: number;

  @Column({ type: 'int', default: 0 })
  units!: number;

  @Column({ name: 'stem_factor', type: 'decimal', precision: 3, scale: 1, default: 0 })
  stemFactor!: number;

  // --- DB-generated (STORED) - never written by the app ---

  @Column({
    name: 'deduction_qty',
    type: 'decimal',
    precision: 10,
    scale: 2,
    insert: false,
    update: false,
  })
  deductionQty!: number;

  @Column({
    name: 'net_qty',
    type: 'decimal',
    precision: 10,
    scale: 2,
    insert: false,
    update: false,
  })
  netQty!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  rate!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, insert: false, update: false })
  amount!: number;
}
