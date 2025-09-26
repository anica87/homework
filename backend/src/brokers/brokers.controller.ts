import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BrokersService } from './brokers.service';
import { BrokerOffice } from '../database/entities/broker-office.entity';

@ApiTags('brokers')
@Controller('api/brokers')
export class BrokersController {
  constructor(private readonly brokersService: BrokersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all active broker offices' })
  @ApiResponse({ status: 200, description: 'Returns all active broker offices' })
  async getAllBrokerOffices(): Promise<BrokerOffice[]> {
    return await this.brokersService.getAllBrokerOffices();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search broker offices' })
  @ApiQuery({ name: 'q', description: 'Search query', required: true })
  @ApiResponse({ status: 200, description: 'Returns matching broker offices' })
  async searchBrokerOffices(@Query('q') query: string): Promise<BrokerOffice[]> {
    return await this.brokersService.searchBrokerOffices(query);
  }

  @Get('city/:cityId')
  @ApiOperation({ summary: 'Get broker offices by city' })
  @ApiParam({ name: 'cityId', description: 'City ID' })
  @ApiResponse({ status: 200, description: 'Returns broker offices in the city' })
  @ApiResponse({ status: 404, description: 'City not found' })
  async getBrokerOfficesByCity(@Param('cityId') cityId: string): Promise<BrokerOffice[]> {
    return await this.brokersService.getBrokerOfficesByCity(cityId);
  }

  @Get('region/:region')
  @ApiOperation({ summary: 'Get broker offices by region' })
  @ApiParam({ name: 'region', description: 'Region name' })
  @ApiResponse({ status: 200, description: 'Returns broker offices in the region' })
  async getBrokerOfficesByRegion(@Param('region') region: string): Promise<BrokerOffice[]> {
    return await this.brokersService.getBrokerOfficesByRegion(region);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a broker office by ID' })
  @ApiParam({ name: 'id', description: 'Broker office ID' })
  @ApiResponse({ status: 200, description: 'Returns the broker office' })
  @ApiResponse({ status: 404, description: 'Broker office not found' })
  async getBrokerOfficeById(@Param('id') id: string): Promise<BrokerOffice> {
    return await this.brokersService.getBrokerOfficeById(id);
  }
}