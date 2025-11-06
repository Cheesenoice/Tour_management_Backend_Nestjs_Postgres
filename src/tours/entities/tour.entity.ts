import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../../users/entities/user.entity';
import { Destination } from '../../destinations/entities/destination.entity';
import { Booking } from '../../bookings/entities/booking.entity';
import { Review } from '../../reviews/entities/review.entity';
import { Itinerary } from './itinerary.entity';
import { CancellationPolicy } from './cancellation-policy.entity';

export enum TourStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  FULL = 'full',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Entity('tours')
export class Tour {
  @PrimaryColumn('varchar', { length: 36 })
  tour_id: string;

  @Column({ type: 'varchar', length: 200 })
  tour_name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'integer' })
  duration: number;

  @Column({ type: 'integer' })
  max_participants: number;

  @Column({ type: 'integer' })
  available_seats: number;

  @Column({ type: 'date' })
  start_date: Date;

  @Column({ type: 'date' })
  end_date: Date;

  @Column({
    type: 'varchar',
    length: 20,
    enum: TourStatus,
    default: TourStatus.DRAFT,
  })
  status: TourStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  image_url: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  created_by: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @ManyToMany(() => Destination, (destination) => destination.tours)
  @JoinTable({
    name: 'tour_destinations',
    joinColumn: { name: 'tour_id', referencedColumnName: 'tour_id' },
    inverseJoinColumn: {
      name: 'destination_id',
      referencedColumnName: 'destination_id',
    },
  })
  destinations: Destination[];

  @OneToMany(() => Itinerary, (itinerary) => itinerary.tour)
  itineraries: Itinerary[];

  @OneToMany(() => Booking, (booking) => booking.tour)
  bookings: Booking[];

  @OneToMany(() => Review, (review) => review.tour)
  reviews: Review[];

  @OneToMany(() => CancellationPolicy, (policy) => policy.tour)
  cancellation_policy: CancellationPolicy;

  @BeforeInsert()
  generateId() {
    if (!this.tour_id) {
      this.tour_id = uuidv4();
    }
  }
}
