import { CreateUserDto } from '../../users/dto/create-user.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto extends CreateUserDto {
  @ApiPropertyOptional({
    description: 'Confirm password (must match password when provided)',
    example: 'Password123!',
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  confirm_password?: string;
}
