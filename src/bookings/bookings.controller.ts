import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserType } from '../users/entities/user.entity';

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new booking' })
  @ApiBody({ type: CreateBookingDto })
  @ApiResponse({
    status: 201,
    description: 'Booking created successfully',
    schema: {
      example: {
        booking_id: 'uuid',
        user_id: 'uuid',
        tour_id: 'uuid',
        quantity: 2,
        total_amount: 5000000,
        status: 'pending_payment',
        contact_name: 'Nguyễn Văn A',
        contact_email: 'nguyenvana@example.com',
        contact_phone: '0909888777',
        tour: {
          tour_id: 'uuid',
          tour_name: 'Tour Hạ Long 2 ngày 1 đêm',
          price: 2500000,
        },
        created_at: '2025-11-06T...',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - tour not available or not enough seats',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Tour not found' })
  async create(
    @Body() createBookingDto: CreateBookingDto,
    @CurrentUser() user: any,
  ) {
    return await this.bookingsService.create(createBookingDto, user.user_id);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all bookings (user sees own, admin sees all)',
  })
  @ApiResponse({
    status: 200,
    description: 'Bookings retrieved successfully',
    schema: {
      example: [
        {
          booking_id: 'uuid',
          user_id: 'uuid',
          tour_id: 'uuid',
          quantity: 2,
          total_amount: 5000000,
          status: 'confirmed',
          tour: {
            tour_id: 'uuid',
            tour_name: 'Tour Hạ Long 2 ngày 1 đêm',
          },
        },
      ],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(@CurrentUser() user: any) {
    const isAdmin = user.user_type === UserType.ADMIN;
    return await this.bookingsService.findAll(user.user_id, isAdmin);
  }

  @Get('statistics')
  @UseGuards(RolesGuard)
  @Roles(UserType.ADMIN)
  @ApiOperation({ summary: 'Get booking statistics (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
    schema: {
      example: {
        total_bookings: 100,
        bookings_by_status: [
          { status: 'confirmed', count: '50' },
          { status: 'pending_payment', count: '30' },
        ],
        total_revenue: 250000000,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async getStatistics() {
    return await this.bookingsService.getStatistics();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get booking details (user can see own, admin can see all)',
  })
  @ApiResponse({
    status: 200,
    description: 'Booking details retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your booking' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const isAdmin = user.user_type === UserType.ADMIN;
    return await this.bookingsService.findOne(id, user.user_id, isAdmin);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update booking (user can update own, admin can update all)',
  })
  @ApiBody({ type: UpdateBookingDto })
  @ApiResponse({ status: 200, description: 'Booking updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your booking' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async update(
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto,
    @CurrentUser() user: any,
  ) {
    const isAdmin = user.user_type === UserType.ADMIN;
    return await this.bookingsService.update(
      id,
      updateBookingDto,
      user.user_id,
      isAdmin,
    );
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a booking' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        cancellation_reason: {
          type: 'string',
          example: 'Thay đổi kế hoạch',
        },
      },
      required: ['cancellation_reason'],
    },
  })
  @ApiResponse({ status: 200, description: 'Booking cancelled successfully' })
  @ApiResponse({ status: 400, description: 'Cannot cancel this booking' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your booking' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async cancel(
    @Param('id') id: string,
    @Body('cancellation_reason') cancellationReason: string,
    @CurrentUser() user: any,
  ) {
    const isAdmin = user.user_type === UserType.ADMIN;
    return await this.bookingsService.cancel(
      id,
      cancellationReason,
      user.user_id,
      isAdmin,
    );
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a booking (Admin only)' })
  @ApiResponse({ status: 204, description: 'Booking deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    const isAdmin = user.user_type === UserType.ADMIN;
    await this.bookingsService.remove(id, user.user_id, isAdmin);
  }
}
