import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ name: 'phone_number' })
  phoneNumber!: string;

  @Column({ nullable: true })
  email!: string;

  @Column({ nullable: true })
  address!: string;

  @Column({ name: 'outstanding_balance', type: 'decimal', precision: 10, scale: 2, default: 0 })
  outstandingBalance!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!  : Date;
}
