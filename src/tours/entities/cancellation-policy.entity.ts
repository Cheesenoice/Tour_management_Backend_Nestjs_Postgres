import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Tour } from './tour.entity';

@Entity('cancellation_policies')
export class CancellationPolicy {
  @PrimaryColumn('varchar', { length: 36 })
  policy_id: string;

  @Column({ type: 'varchar', length: 36, unique: true })
  tour_id: string;

  @Column({ type: 'integer' })
  days_before: number;

  @Column({ type: 'integer' })
  refund_percentage: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => Tour, (tour) => tour.cancellation_policy, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tour_id' })
  tour: Tour;

  @BeforeInsert()
  generateId() {
    if (!this.policy_id) {
      this.policy_id = uuidv4();
    }
  }
}
