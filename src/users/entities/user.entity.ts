import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ApiProperty } from '@nestjs/swagger';

export enum UserType {
  USER = 'user',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @ApiProperty({ example: 'af40626d-78c2-4f6d-8797-4b4f3143f834' })
  @PrimaryColumn('varchar', { length: 36 })
  user_id: string;

  @ApiProperty({ example: 'johndoe' })
  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @ApiProperty({ example: 'john@example.com' })
  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password_hash: string;

  @ApiProperty({ example: 'John Doe' })
  @Column({ type: 'varchar', length: 100 })
  full_name: string;

  @ApiProperty({ example: '0909123456', required: false })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @ApiProperty({ example: '1990-01-15', required: false })
  @Column({ type: 'date', nullable: true })
  date_of_birth: Date;

  @ApiProperty({ enum: UserType, example: UserType.USER })
  @Column({
    type: 'varchar',
    length: 10,
    enum: UserType,
    default: UserType.USER,
  })
  user_type: UserType;

  @ApiProperty({ example: false })
  @Column({ type: 'boolean', default: false })
  is_verified: boolean;

  @ApiProperty()
  @CreateDateColumn({ type: 'timestamp with time zone' })
  created_at: Date;

  @ApiProperty()
  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updated_at: Date;

  @BeforeInsert()
  generateId() {
    if (!this.user_id) {
      this.user_id = uuidv4();
    }
  }
}
