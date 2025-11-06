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

@Entity('itineraries')
export class Itinerary {
  @PrimaryColumn('varchar', { length: 36 })
  itinerary_id: string;

  @Column({ type: 'varchar', length: 36 })
  tour_id: string;

  @Column({ type: 'integer' })
  day_number: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  activities: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  meals: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  accommodation: string;

  @ManyToOne(() => Tour, (tour) => tour.itineraries, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tour_id' })
  tour: Tour;

  @BeforeInsert()
  generateId() {
    if (!this.itinerary_id) {
      this.itinerary_id = uuidv4();
    }
  }
}
