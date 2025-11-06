import {
  IsOptional,
  IsString,
  IsNumber,
  IsEnum,
  IsDateString,
  Min,
  Max,
  IsInt,
  IsUUID,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TourStatus } from '../entities/tour.entity';
import { Type } from 'class-transformer';

export class FilterTourDto {
  @ApiPropertyOptional({
    description: 'Tìm kiếm theo tên hoặc mô tả tour',
    example: 'Hạ Long',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Lọc theo trạng thái',
    enum: TourStatus,
    example: TourStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(TourStatus)
  status?: TourStatus;

  @ApiPropertyOptional({
    description: 'Giá tối thiểu',
    example: 1000000,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_price?: number;

  @ApiPropertyOptional({
    description: 'Giá tối đa',
    example: 5000000,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_price?: number;

  @ApiPropertyOptional({
    description: 'Ngày bắt đầu tìm kiếm (lọc tours bắt đầu từ ngày này)',
    example: '2025-12-01',
  })
  @IsOptional()
  @IsDateString()
  start_date_from?: string;

  @ApiPropertyOptional({
    description: 'Ngày bắt đầu tìm kiếm (lọc tours bắt đầu đến ngày này)',
    example: '2025-12-31',
  })
  @IsOptional()
  @IsDateString()
  start_date_to?: string;

  @ApiPropertyOptional({
    description: 'Thời lượng tối thiểu (số ngày)',
    example: 2,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  min_duration?: number;

  @ApiPropertyOptional({
    description: 'Thời lượng tối đa (số ngày)',
    example: 7,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  max_duration?: number;

  @ApiPropertyOptional({
    description: 'Lọc theo destination ID',
    example: 'uuid-destination',
  })
  @IsOptional()
  @IsUUID('4')
  destination_id?: string;

  @ApiPropertyOptional({
    description: 'Chỉ lấy tours còn chỗ trống',
    example: true,
  })
  @IsOptional()
  @Type(() => Boolean)
  available_only?: boolean;

  @ApiPropertyOptional({
    description: 'Số trang (bắt đầu từ 1)',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Số lượng kết quả mỗi trang',
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Sắp xếp theo trường (price, start_date, created_at)',
    example: 'price',
    enum: ['price', 'start_date', 'created_at', 'duration'],
  })
  @IsOptional()
  @IsString()
  sort_by?: string;

  @ApiPropertyOptional({
    description: 'Thứ tự sắp xếp',
    example: 'ASC',
    enum: ['ASC', 'DESC'],
  })
  @IsOptional()
  @IsString()
  sort_order?: 'ASC' | 'DESC';
}
