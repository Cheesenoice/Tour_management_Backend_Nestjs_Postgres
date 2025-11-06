import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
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
  ApiQuery,
} from '@nestjs/swagger';
import { ToursService } from './tours.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserType } from '../users/entities/user.entity';

@ApiTags('tours')
@Controller('tours')
export class ToursController {
  constructor(private readonly toursService: ToursService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new tour (Admin only)' })
  @ApiBody({ type: CreateTourDto })
  @ApiResponse({
    status: 201,
    description: 'Tour created successfully',
    schema: {
      example: {
        tour_id: 'uuid',
        tour_name: 'Tour Hạ Long 2 ngày 1 đêm',
        description: 'Khám phá vịnh Hạ Long',
        price: 2500000,
        duration: 2,
        max_participants: 30,
        available_seats: 30,
        start_date: '2025-12-01',
        end_date: '2025-12-03',
        status: 'active',
        destinations: [],
        created_at: '2025-11-06T...',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async create(@Body() createTourDto: CreateTourDto, @CurrentUser() user: any) {
    return await this.toursService.create(createTourDto, user.user_id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tours with filters and pagination' })
  @ApiResponse({
    status: 200,
    description: 'Tours retrieved successfully',
    schema: {
      example: {
        data: [
          {
            tour_id: 'uuid',
            tour_name: 'Tour Hạ Long 2 ngày 1 đêm',
            price: 2500000,
            duration: 2,
            available_seats: 30,
            start_date: '2025-12-01',
            status: 'active',
            destinations: [],
          },
        ],
        meta: {
          total: 100,
          page: 1,
          limit: 10,
          total_pages: 10,
        },
      },
    },
  })
  async findAll(@Query() filterDto: FilterTourDto) {
    return await this.toursService.findAll(filterDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get tour details by ID' })
  @ApiResponse({
    status: 200,
    description: 'Tour details retrieved successfully',
    schema: {
      example: {
        tour_id: 'uuid',
        tour_name: 'Tour Hạ Long 2 ngày 1 đêm',
        description: 'Khám phá vịnh Hạ Long',
        price: 2500000,
        duration: 2,
        max_participants: 30,
        available_seats: 30,
        start_date: '2025-12-01',
        end_date: '2025-12-03',
        status: 'active',
        destinations: [],
        itineraries: [],
        cancellation_policy: null,
        creator: {
          user_id: 'uuid',
          username: 'admin',
          full_name: 'Administrator',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Tour not found' })
  async findOne(@Param('id') id: string) {
    return await this.toursService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update tour details (Admin only)' })
  @ApiBody({ type: UpdateTourDto })
  @ApiResponse({ status: 200, description: 'Tour updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Tour not found' })
  async update(@Param('id') id: string, @Body() updateTourDto: UpdateTourDto) {
    return await this.toursService.update(id, updateTourDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a tour (Admin only)' })
  @ApiResponse({ status: 204, description: 'Tour deleted successfully' })
  @ApiResponse({ status: 400, description: 'Cannot delete tour with bookings' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Tour not found' })
  async remove(@Param('id') id: string) {
    await this.toursService.remove(id);
  }

  @Get(':id/availability')
  @ApiOperation({ summary: 'Check tour availability for booking' })
  @ApiQuery({
    name: 'quantity',
    required: true,
    type: Number,
    description: 'Number of seats to check',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Availability checked',
    schema: {
      example: {
        tour_id: 'uuid',
        available: true,
        requested_quantity: 2,
        available_seats: 30,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Tour not found' })
  async checkAvailability(
    @Param('id') id: string,
    @Query('quantity') quantity: number,
  ) {
    const available = await this.toursService.checkAvailability(
      id,
      Number(quantity),
    );

    return {
      tour_id: id,
      available,
      requested_quantity: Number(quantity),
    };
  }
}
