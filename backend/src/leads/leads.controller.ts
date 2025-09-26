import { Controller, Get, Post, Body, Param, Patch, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { LeadsService } from './leads.service';
import { CreateLeadDto, AssignLeadDto } from './dto/create-lead.dto';
import { Lead } from '../database/entities/lead.entity';

@ApiTags('leads')
@Controller('api/leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new lead' })
  @ApiResponse({ status: 201, description: 'Lead created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'City not found' })
  async createLead(@Body() createLeadDto: CreateLeadDto) {
    return await this.leadsService.createLead(createLeadDto);
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Assign a lead to a broker office' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  @ApiResponse({ status: 200, description: 'Lead assigned successfully' })
  @ApiResponse({ status: 404, description: 'Lead or broker office not found' })
  @ApiResponse({ status: 400, description: 'Broker office is not active' })
  async assignLead(
    @Param('id') leadId: string,
    @Body() assignLeadDto: AssignLeadDto,
  ): Promise<Lead> {
    return await this.leadsService.assignLead(leadId, assignLeadDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all leads' })
  @ApiResponse({ status: 200, description: 'Returns all leads' })
  async getAllLeads(): Promise<Lead[]> {
    return await this.leadsService.getAllLeads();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a lead by ID' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  @ApiResponse({ status: 200, description: 'Returns the lead' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async getLeadById(@Param('id') id: string): Promise<Lead> {
    return await this.leadsService.getLeadById(id);
  }
}