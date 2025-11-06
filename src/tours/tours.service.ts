import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  In,
  Between,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm';
import { Tour } from './entities/tour.entity';
import { Destination } from '../destinations/entities/destination.entity';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';

@Injectable()
export class ToursService {
  constructor(
    @InjectRepository(Tour)
    private toursRepository: Repository<Tour>,
    @InjectRepository(Destination)
    private destinationsRepository: Repository<Destination>,
  ) {}

  async create(createTourDto: CreateTourDto, createdBy: string) {
    const { destination_ids, ...tourData } = createTourDto;

    // Validate dates (allow same-day tours: end_date >= start_date)
    const startDate = new Date(createTourDto.start_date);
    const endDate = new Date(createTourDto.end_date);

    if (endDate < startDate) {
      throw new BadRequestException('End date cannot be before start date');
    }

    // Initialize available seats = max participants
    const tour = this.toursRepository.create({
      ...tourData,
      available_seats: createTourDto.max_participants,
      created_by: createdBy,
    });

    // Add destinations if provided
    if (destination_ids && destination_ids.length > 0) {
      const destinations = await this.destinationsRepository.findBy({
        destination_id: In(destination_ids),
      });

      if (destinations.length !== destination_ids.length) {
        throw new BadRequestException(
          'One or more destination IDs are invalid',
        );
      }

      tour.destinations = destinations;
    }

    const savedTour = await this.toursRepository.save(tour);

    // Load relations for response
    return this.findOne(savedTour.tour_id);
  }

  async findAll(filterDto: FilterTourDto) {
    const {
      search,
      status,
      min_price,
      max_price,
      start_date_from,
      start_date_to,
      min_duration,
      max_duration,
      destination_id,
      available_only,
      page = 1,
      limit = 10,
      sort_by = 'created_at',
      sort_order = 'DESC',
    } = filterDto;

    const queryBuilder = this.toursRepository
      .createQueryBuilder('tour')
      .leftJoinAndSelect('tour.destinations', 'destination')
      .leftJoinAndSelect('tour.creator', 'creator');

    // Search by name or description
    if (search) {
      queryBuilder.andWhere(
        '(tour.tour_name ILIKE :search OR tour.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Filter by status
    if (status) {
      queryBuilder.andWhere('tour.status = :status', { status });
    }

    // Filter by price range
    if (min_price !== undefined) {
      queryBuilder.andWhere('tour.price >= :min_price', { min_price });
    }
    if (max_price !== undefined) {
      queryBuilder.andWhere('tour.price <= :max_price', { max_price });
    }

    // Filter by start date range
    if (start_date_from) {
      queryBuilder.andWhere('tour.start_date >= :start_date_from', {
        start_date_from,
      });
    }
    if (start_date_to) {
      queryBuilder.andWhere('tour.start_date <= :start_date_to', {
        start_date_to,
      });
    }

    // Filter by duration
    if (min_duration !== undefined) {
      queryBuilder.andWhere('tour.duration >= :min_duration', { min_duration });
    }
    if (max_duration !== undefined) {
      queryBuilder.andWhere('tour.duration <= :max_duration', { max_duration });
    }

    // Filter by destination
    if (destination_id) {
      queryBuilder.andWhere('destination.destination_id = :destination_id', {
        destination_id,
      });
    }

    // Filter available tours only
    if (available_only === true) {
      queryBuilder.andWhere('tour.available_seats > 0');
    }

    // Sorting
    const allowedSortFields = ['price', 'start_date', 'created_at', 'duration'];
    const sortField = allowedSortFields.includes(sort_by)
      ? sort_by
      : 'created_at';
    queryBuilder.orderBy(`tour.${sortField}`, sort_order);

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [tours, total] = await queryBuilder.getManyAndCount();

    return {
      data: tours.map((tour) => {
        // Remove password_hash from creator if present
        if (tour.creator && 'password_hash' in tour.creator) {
          const { password_hash, ...creatorData } = tour.creator as any;
          return { ...tour, creator: creatorData };
        }
        return tour;
      }),
      meta: {
        total,
        page,
        limit,
        total_pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const tour = await this.toursRepository.findOne({
      where: { tour_id: id },
      relations: [
        'destinations',
        'creator',
        'itineraries',
        'cancellation_policy',
      ],
      order: {
        itineraries: {
          day_number: 'ASC',
        },
      },
    });

    if (!tour) {
      throw new NotFoundException(`Tour with ID ${id} not found`);
    }

    // Remove password_hash from creator
    if (tour.creator && 'password_hash' in tour.creator) {
      const { password_hash, ...creatorData } = tour.creator as any;
      tour.creator = creatorData as any;
    }

    return tour;
  }

  async update(id: string, updateTourDto: UpdateTourDto) {
    const { destination_ids, ...tourData } = updateTourDto;

    const tour = await this.toursRepository.findOne({
      where: { tour_id: id },
      relations: ['destinations'],
    });

    if (!tour) {
      throw new NotFoundException(`Tour with ID ${id} not found`);
    }

    // Validate dates if both are provided (allow same-day tours)
    if (updateTourDto.start_date && updateTourDto.end_date) {
      const startDate = new Date(updateTourDto.start_date);
      const endDate = new Date(updateTourDto.end_date);

      if (endDate < startDate) {
        throw new BadRequestException('End date cannot be before start date');
      }
    }

    // Update max_participants logic: recalculate available_seats
    if (updateTourDto.max_participants !== undefined) {
      const bookedSeats = tour.max_participants - tour.available_seats;
      const newAvailableSeats = updateTourDto.max_participants - bookedSeats;

      if (newAvailableSeats < 0) {
        throw new BadRequestException(
          'Cannot reduce max_participants below current bookings',
        );
      }

      tourData['available_seats'] = newAvailableSeats;
    }

    // Update destinations if provided
    if (destination_ids !== undefined) {
      if (destination_ids.length === 0) {
        tour.destinations = [];
      } else {
        const destinations = await this.destinationsRepository.findBy({
          destination_id: In(destination_ids),
        });

        if (destinations.length !== destination_ids.length) {
          throw new BadRequestException(
            'One or more destination IDs are invalid',
          );
        }

        tour.destinations = destinations;
      }
    }

    // Update tour data
    Object.assign(tour, tourData);

    await this.toursRepository.save(tour);

    return this.findOne(id);
  }

  async remove(id: string) {
    const tour = await this.toursRepository.findOne({
      where: { tour_id: id },
    });

    if (!tour) {
      throw new NotFoundException(`Tour with ID ${id} not found`);
    }

    // Check for active bookings
    // Note: This should ideally check the bookings relation
    // For now, we'll allow deletion and let DB constraints handle it
    try {
      await this.toursRepository.remove(tour);
    } catch (error) {
      if (error.code === '23503') {
        throw new BadRequestException(
          'Cannot delete tour with existing bookings. Cancel all bookings first.',
        );
      }
      throw error;
    }

    return;
  }

  // Helper method to check availability
  async checkAvailability(tourId: string, quantity: number): Promise<boolean> {
    const tour = await this.toursRepository.findOne({
      where: { tour_id: tourId },
      select: ['tour_id', 'available_seats'],
    });

    if (!tour) {
      throw new NotFoundException(`Tour with ID ${tourId} not found`);
    }

    return tour.available_seats >= quantity;
  }

  // Helper method to update available seats (will be used by bookings module)
  async updateAvailableSeats(tourId: string, change: number) {
    const tour = await this.toursRepository.findOne({
      where: { tour_id: tourId },
    });

    if (!tour) {
      throw new NotFoundException(`Tour with ID ${tourId} not found`);
    }

    tour.available_seats += change;

    if (tour.available_seats < 0) {
      throw new BadRequestException('Not enough available seats');
    }

    if (tour.available_seats > tour.max_participants) {
      throw new BadRequestException(
        'Available seats cannot exceed max participants',
      );
    }

    await this.toursRepository.save(tour);

    return tour;
  }
}
