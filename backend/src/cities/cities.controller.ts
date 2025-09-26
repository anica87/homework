import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { CitiesService } from './cities.service';
import { City } from '../database/entities/city.entity';
import { CityDto } from './dto/city.dto';

@ApiTags('cities')
@Controller('api/cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search cities by name or region' })
  @ApiQuery({ name: 'q', description: 'Search query', required: true })
  @ApiQuery({ name: 'limit', description: 'Maximum number of results', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Returns matching cities', type: [CityDto] })
  async searchCities(
    @Query('q') query: string,
    @Query('limit') limit?: string,
  ): Promise<CityDto[]> {
    const limitNumber = limit ? parseInt(limit, 10) : 10;
    const cities = await this.citiesService.searchCities(query, limitNumber);
    return cities.map(city => new CityDto(city));
  }

  @Get()
  @ApiOperation({ summary: 'Get all cities' })
  @ApiResponse({ status: 200, description: 'Returns all cities', type: [CityDto] })
  async getAllCities(): Promise<CityDto[]> {
    const cities = await this.citiesService.getAllCities();
    return cities.map(city => new CityDto(city));
  }

  @Get('region/:region')
  @ApiOperation({ summary: 'Get cities by region' })
  @ApiParam({ name: 'region', description: 'Region name' })
  @ApiResponse({ status: 200, description: 'Returns cities in the region', type: [CityDto] })
  async getCitiesByRegion(@Param('region') region: string): Promise<CityDto[]> {
    const cities = await this.citiesService.getCitiesByRegion(region);
    return cities.map(city => new CityDto(city));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a city by ID' })
  @ApiParam({ name: 'id', description: 'City ID' })
  @ApiResponse({ status: 200, description: 'Returns the city', type: CityDto })
  @ApiResponse({ status: 404, description: 'City not found' })
  async getCityById(@Param('id') id: string): Promise<CityDto | null> {
    const city = await this.citiesService.getCityById(id);
    return city ? new CityDto(city) : null;
  }
}