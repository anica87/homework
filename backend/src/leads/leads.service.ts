import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead, LeadStatus } from '../database/entities/lead.entity';
import { BrokerOffice } from '../database/entities/broker-office.entity';
import { City } from '../database/entities/city.entity';
import { CreateLeadDto, AssignLeadDto } from './dto/create-lead.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private leadRepository: Repository<Lead>,
    @InjectRepository(BrokerOffice)
    private brokerOfficeRepository: Repository<BrokerOffice>,
    @InjectRepository(City)
    private cityRepository: Repository<City>,
  ) {}

  async createLead(createLeadDto: CreateLeadDto): Promise<{ lead: Lead; suggestedBrokers: BrokerOffice[] }> {
    // Check if city exists
    const city = await this.cityRepository.findOne({ 
      where: { id: createLeadDto.cityId } 
    });
    
    if (!city) {
      throw new NotFoundException(`City with ID ${createLeadDto.cityId} not found`);
    }

    // Create the lead
    const lead = this.leadRepository.create({
      ...createLeadDto,
      city,
      status: LeadStatus.NEW,
    });

    const savedLead = await this.leadRepository.save(lead);

    // Find suggested brokers based on location logic
    const suggestedBrokers = await this.findSuggestedBrokers(city);

    return {
      lead: savedLead,
      suggestedBrokers,
    };
  }

  async assignLead(leadId: string, assignLeadDto: AssignLeadDto): Promise<Lead> {
    // Find the lead
    const lead = await this.leadRepository.findOne({
      where: { id: leadId },
      relations: ['city'],
    });

    if (!lead) {
      throw new NotFoundException(`Lead with ID ${leadId} not found`);
    }

    // Find the broker office
    const brokerOffice = await this.brokerOfficeRepository.findOne({
      where: { id: assignLeadDto.brokerOfficeId },
      relations: ['city'],
    });

    if (!brokerOffice) {
      throw new NotFoundException(`Broker office with ID ${assignLeadDto.brokerOfficeId} not found`);
    }

    if (!brokerOffice.isActive) {
      throw new BadRequestException('Selected broker office is not active');
    }

    // Update lead
    lead.assignedBroker = brokerOffice;
    lead.status = LeadStatus.ASSIGNED;

    return await this.leadRepository.save(lead);
  }

  async findSuggestedBrokers(city: City): Promise<BrokerOffice[]> {
    // First, try to find brokers in the same city
    const localBrokers = await this.brokerOfficeRepository.find({
      where: { 
        city: { id: city.id },
        isActive: true,
      },
      relations: ['city'],
    });

    if (localBrokers.length > 0) {
      return localBrokers;
    }

    // If no local brokers, find the 3 closest brokers by proximity
    const allBrokers = await this.brokerOfficeRepository.find({
      where: { isActive: true },
      relations: ['city'],
    });

    // Calculate distances and sort by proximity
    const brokersWithDistance = allBrokers.map(broker => {
      const distance = this.calculateDistance(
        city.latitude,
        city.longitude,
        broker.city.latitude,
        broker.city.longitude
      );
      return { broker, distance };
    });

    // Sort by distance and return top 3
    return brokersWithDistance
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3)
      .map(item => item.broker);
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    // Haversine formula to calculate distance between two points
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  async getAllLeads(): Promise<Lead[]> {
    return await this.leadRepository.find({
      relations: ['city', 'assignedBroker', 'assignedBroker.city'],
      order: { createdAt: 'DESC' },
    });
  }

  async getLeadById(id: string): Promise<Lead> {
    const lead = await this.leadRepository.findOne({
      where: { id },
      relations: ['city', 'assignedBroker', 'assignedBroker.city'],
    });

    if (!lead) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }

    return lead;
  }
}