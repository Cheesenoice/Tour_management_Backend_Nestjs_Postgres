import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../../users/entities/user.entity';
import { Booking } from '../../bookings/entities/booking.entity';

export enum NotificationType {
  BOOKING_CONFIRM = 'booking_confirm',
  PAYMENT_CONFIRM = 'payment_confirm',
  CANCELLATION = 'cancellation',
  REMINDER = 'reminder',
}

export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
}

@Entity('notifications')
export class Notification {
  @PrimaryColumn('varchar', { length: 36 })
  notification_id: string;

  @Column({ type: 'varchar', length: 36 })
  user_id: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  booking_id: string;

  @Column({
    type: 'varchar',
    length: 20,
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({ type: 'varchar', length: 200 })
  subject: string;

  @Column({ type: 'text' })
  message: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  sent_date: Date;

  @Column({ type: 'boolean', default: false })
  is_read: boolean;

  @Column({
    type: 'varchar',
    length: 10,
    enum: NotificationChannel,
  })
  channel: NotificationChannel;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Booking, (booking) => booking.notifications, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @BeforeInsert()
  generateId() {
    if (!this.notification_id) {
      this.notification_id = uuidv4();
    }
  }
}
