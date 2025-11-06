import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { Booking } from './entities/booking.entity';
import { Tour } from '../tours/entities/tour.entity';
import { ToursModule } from '../tours/tours.module';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, Tour]), ToursModule],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
