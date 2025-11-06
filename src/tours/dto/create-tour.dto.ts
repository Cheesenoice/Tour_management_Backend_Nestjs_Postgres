import {
  IsString,
  IsNumber,
  IsInt,
  IsDateString,
  IsOptional,
  IsEnum,
  Min,
  Max,
  MaxLength,
  IsArray,
  ArrayMinSize,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TourStatus } from '../entities/tour.entity';

export class CreateTourDto {
  @ApiProperty({
    description: 'Tên tour',
    example: 'Tour Hạ Long 2 ngày 1 đêm',
    maxLength: 200,
  })
  @IsString()
  @MaxLength(200)
  tour_name: string;

  @ApiPropertyOptional({
    description: 'Mô tả chi tiết về tour',
    example: 'Khám phá vịnh Hạ Long - Di sản thiên nhiên thế giới',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Giá tour (VND)',
    example: 2500000,
    minimum: 0,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Thời gian tour (số ngày)',
    example: 2,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  duration: number;

  @ApiProperty({
    description: 'Số lượng người tham gia tối đa',
    example: 30,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  max_participants: number;

  @ApiProperty({
    description: 'Ngày bắt đầu tour (ISO date)',
    example: '2025-12-01',
  })
  @IsDateString()
  start_date: string;

  @ApiProperty({
    description: 'Ngày kết thúc tour (ISO date)',
    example: '2025-12-03',
  })
  @IsDateString()
  end_date: string;

  @ApiPropertyOptional({
    description: 'Trạng thái tour',
    enum: TourStatus,
    default: TourStatus.DRAFT,
    example: TourStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(TourStatus)
  status?: TourStatus;

  @ApiPropertyOptional({
    description: 'URL hình ảnh đại diện',
    example: 'https://example.com/halong.jpg',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  image_url?: string;

  @ApiPropertyOptional({
    description: 'Danh sách ID các điểm đến (destinations)',
    example: ['uuid-1', 'uuid-2'],
    isArray: true,
    type: String,
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  destination_ids?: string[];
}
