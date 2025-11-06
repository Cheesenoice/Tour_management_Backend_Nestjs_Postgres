import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToMany,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Tour } from '../../tours/entities/tour.entity';

@Entity('destinations')
export class Destination {
  @PrimaryColumn('varchar', { length: 36 })
  destination_id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  country: string;

  @Column({ type: 'varchar', length: 50 })
  city: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  image_url: string;

  @ManyToMany(() => Tour, (tour) => tour.destinations)
  tours: Tour[];

  @BeforeInsert()
  generateId() {
    if (!this.destination_id) {
      this.destination_id = uuidv4();
    }
  }
}
