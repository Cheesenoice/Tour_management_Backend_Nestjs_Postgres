import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ToursService } from './tours.service';
import { ToursController } from './tours.controller';
import { Tour } from './entities/tour.entity';
import { Itinerary } from './entities/itinerary.entity';
import { CancellationPolicy } from './entities/cancellation-policy.entity';
import { Destination } from '../destinations/entities/destination.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Tour,
      Itinerary,
      CancellationPolicy,
      Destination,
    ]),
  ],
  controllers: [ToursController],
  providers: [ToursService],
  exports: [ToursService],
})
export class ToursModule {}
