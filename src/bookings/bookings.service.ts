import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './entities/booking.entity';
import { Tour, TourStatus } from '../tours/entities/tour.entity';
import { ToursService } from '../tours/tours.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(Tour)
    private toursRepository: Repository<Tour>,
    private toursService: ToursService,
  ) {}

  async create(createBookingDto: CreateBookingDto, userId: string) {
    const { tour_id, quantity, ...bookingData } = createBookingDto;

    // Check tour exists and is available
    const tour = await this.toursRepository.findOne({
      where: { tour_id },
    });

    if (!tour) {
      throw new NotFoundException(`Tour with ID ${tour_id} not found`);
    }

    // Validate tour status
    if (tour.status !== TourStatus.ACTIVE) {
      throw new BadRequestException(
        `Tour is not available for booking. Current status: ${tour.status}`,
      );
    }

    // Check tour date
    const now = new Date();
    const tourStartDate = new Date(tour.start_date);
    if (tourStartDate <= now) {
      throw new BadRequestException('Cannot book tours that have already started');
    }

    // Check capacity
    const isAvailable = await this.toursService.checkAvailability(
      tour_id,
      quantity,
    );

    if (!isAvailable) {
      throw new BadRequestException(
        `Not enough seats available. Only ${tour.available_seats} seats remaining.`,
      );
    }

    // Calculate total amount
    const total_amount = Number(tour.price) * quantity;

    // Create booking
    const booking = this.bookingsRepository.create({
      ...bookingData,
      tour_id,
      user_id: userId,
      quantity,
      total_amount,
      status: BookingStatus.PENDING_PAYMENT,
    });

    const savedBooking = await this.bookingsRepository.save(booking);

    // Update tour available seats
    await this.toursService.updateAvailableSeats(tour_id, -quantity);

    // Load relations for response
    return this.findOne(savedBooking.booking_id, userId);
  }

  async findAll(userId: string, isAdmin: boolean = false) {
    const queryBuilder = this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.tour', 'tour')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.payment', 'payment')
      .orderBy('booking.created_at', 'DESC');

    // Non-admin users can only see their own bookings
    if (!isAdmin) {
      queryBuilder.where('booking.user_id = :userId', { userId });
    }

    const bookings = await queryBuilder.getMany();

    // Remove password_hash from user
    return bookings.map((booking) => {
      if (booking.user && 'password_hash' in booking.user) {
        const { password_hash, ...userData } = booking.user as any;
        booking.user = userData as any;
      }
      return booking;
    });
  }

  async findOne(id: string, userId: string, isAdmin: boolean = false) {
    const booking = await this.bookingsRepository.findOne({
      where: { booking_id: id },
      relations: ['tour', 'user', 'payment'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    // Non-admin users can only access their own bookings
    if (!isAdmin && booking.user_id !== userId) {
      throw new ForbiddenException('You can only access your own bookings');
    }

    // Remove password_hash from user
    if (booking.user && 'password_hash' in booking.user) {
      const { password_hash, ...userData } = booking.user as any;
      booking.user = userData as any;
    }

    return booking;
  }

  async update(
    id: string,
    updateBookingDto: UpdateBookingDto,
    userId: string,
    isAdmin: boolean = false,
  ) {
    const booking = await this.bookingsRepository.findOne({
      where: { booking_id: id },
      relations: ['tour'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    // Non-admin users can only update their own bookings
    if (!isAdmin && booking.user_id !== userId) {
      throw new ForbiddenException('You can only update your own bookings');
    }

    // Validate status transitions
    if (updateBookingDto.status) {
      this.validateStatusTransition(booking.status, updateBookingDto.status);
    }

    // Handle cancellation
    if (
      updateBookingDto.status === BookingStatus.CANCELLED &&
      booking.status !== BookingStatus.CANCELLED
    ) {
      // Return seats to tour
      await this.toursService.updateAvailableSeats(
        booking.tour_id,
        booking.quantity,
      );

      // Process refund if payment exists (to be implemented with payment module)
      // TODO: Create refund logic in payment service
    }

    // Handle quantity change (only for pending bookings)
    if (
      updateBookingDto.quantity &&
      updateBookingDto.quantity !== booking.quantity
    ) {
      if (booking.status !== BookingStatus.PENDING_PAYMENT) {
        throw new BadRequestException(
          'Cannot change quantity after booking is confirmed',
        );
      }

      const quantityDiff = updateBookingDto.quantity - booking.quantity;

      // Check availability for increased quantity
      if (quantityDiff > 0) {
        const isAvailable = await this.toursService.checkAvailability(
          booking.tour_id,
          quantityDiff,
        );

        if (!isAvailable) {
          throw new BadRequestException('Not enough seats available');
        }
      }

      // Update tour available seats
      await this.toursService.updateAvailableSeats(
        booking.tour_id,
        -quantityDiff,
      );

      // Recalculate total amount
      updateBookingDto['total_amount'] =
        Number(booking.tour.price) * updateBookingDto.quantity;
    }

    // Update booking
    Object.assign(booking, updateBookingDto);
    await this.bookingsRepository.save(booking);

    return this.findOne(id, userId, isAdmin);
  }

  async cancel(
    id: string,
    cancellationReason: string,
    userId: string,
    isAdmin: boolean = false,
  ) {
    return this.update(
      id,
      {
        status: BookingStatus.CANCELLED,
        cancellation_reason: cancellationReason,
      },
      userId,
      isAdmin,
    );
  }

  async remove(id: string, userId: string, isAdmin: boolean = false) {
    const booking = await this.bookingsRepository.findOne({
      where: { booking_id: id },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    // Only admin can delete bookings
    if (!isAdmin) {
      throw new ForbiddenException('Only admins can delete bookings');
    }

    // If booking is not cancelled, return seats
    if (booking.status !== BookingStatus.CANCELLED) {
      await this.toursService.updateAvailableSeats(
        booking.tour_id,
        booking.quantity,
      );
    }

    await this.bookingsRepository.remove(booking);
  }

  // Helper method to validate status transitions
  private validateStatusTransition(
    currentStatus: BookingStatus,
    newStatus: BookingStatus,
  ): void {
    const validTransitions: Record<BookingStatus, BookingStatus[]> = {
      [BookingStatus.PENDING_PAYMENT]: [
        BookingStatus.CONFIRMED,
        BookingStatus.CANCELLED,
      ],
      [BookingStatus.CONFIRMED]: [
        BookingStatus.COMPLETED,
        BookingStatus.CANCELLED,
        BookingStatus.NO_SHOW,
      ],
      [BookingStatus.CANCELLED]: [], // Cannot transition from cancelled
      [BookingStatus.COMPLETED]: [], // Cannot transition from completed
      [BookingStatus.NO_SHOW]: [], // Cannot transition from no_show
    };

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }

  // Get booking statistics (admin only)
  async getStatistics() {
    const totalBookings = await this.bookingsRepository.count();

    const bookingsByStatus = await this.bookingsRepository
      .createQueryBuilder('booking')
      .select('booking.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('booking.status')
      .getRawMany();

    const totalRevenue = await this.bookingsRepository
      .createQueryBuilder('booking')
      .select('SUM(booking.total_amount)', 'total')
      .where('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED],
      })
      .getRawOne();

    return {
      total_bookings: totalBookings,
      bookings_by_status: bookingsByStatus,
      total_revenue: totalRevenue?.total || 0,
    };
  }
}
