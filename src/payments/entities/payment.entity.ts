import {
  Entity,
  Column,
  PrimaryColumn,
  OneToOne,
  JoinColumn,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Booking } from '../../bookings/entities/booking.entity';

export enum PaymentMethod {
  ONLINE = 'online',
  BANK_TRANSFER = 'bank_transfer',
  CASH = 'cash',
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Entity('payments')
export class Payment {
  @PrimaryColumn('varchar', { length: 36 })
  payment_id: string;

  @Column({ type: 'varchar', length: 36, unique: true })
  booking_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'varchar',
    length: 20,
    enum: PaymentMethod,
  })
  payment_method: PaymentMethod;

  @Column({
    type: 'varchar',
    length: 20,
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  payment_status: PaymentStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  transaction_id: string;

  @Column({ type: 'timestamp with time zone', nullable: true })
  payment_date: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  refund_amount: number;

  @Column({ type: 'timestamp with time zone', nullable: true })
  refund_date: Date;

  @Column({ type: 'jsonb', nullable: true })
  gateway_response: object;

  @OneToOne(() => Booking, (booking) => booking.payment, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @BeforeInsert()
  generateId() {
    if (!this.payment_id) {
      this.payment_id = uuidv4();
    }
  }
}
