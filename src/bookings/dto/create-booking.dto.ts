import {
  IsString,
  IsInt,
  IsEmail,
  IsOptional,
  Min,
  MaxLength,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({
    description: 'ID của tour cần đặt',
    example: 'uuid-tour-id',
  })
  @IsUUID('4')
  tour_id: string;

  @ApiProperty({
    description: 'Số lượng người tham gia',
    example: 2,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({
    description: 'Tên người liên hệ',
    example: 'Nguyễn Văn A',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  contact_name: string;

  @ApiProperty({
    description: 'Email người liên hệ',
    example: 'nguyenvana@example.com',
    maxLength: 100,
  })
  @IsEmail()
  @MaxLength(100)
  contact_email: string;

  @ApiProperty({
    description: 'Số điện thoại người liên hệ',
    example: '0909888777',
    maxLength: 20,
  })
  @IsString()
  @MaxLength(20)
  contact_phone: string;

  @ApiPropertyOptional({
    description: 'Yêu cầu đặc biệt (ăn chay, dị ứng, v.v.)',
    example: 'Ăn chay, phòng riêng',
  })
  @IsOptional()
  @IsString()
  special_requests?: string;
}
