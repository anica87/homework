import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BrokerOffice } from '../database/entities/broker-office.entity';
import { City } from '../database/entities/city.entity';

@Injectable()
export class BrokersService {
  constructor(
    @InjectRepository(BrokerOffice)
    private brokerOfficeRepository: Repository<BrokerOffice>,
    @InjectRepository(City)
    private cityRepository: Repository<City>,
  ) {}

  async getAllBrokerOffices(): Promise<BrokerOffice[]> {
    return await this.brokerOfficeRepository.find({
      where: { isActive: true },
      relations: ['city'],
      order: { name: 'ASC' },
    });
  }

  async getBrokerOfficeById(id: string): Promise<BrokerOffice> {
    const brokerOffice = await this.brokerOfficeRepository.findOne({
      where: { id, isActive: true },
      relations: ['city'],
    });

    if (!brokerOffice) {
      throw new NotFoundException(`Broker office with ID ${id} not found`);
    }

    return brokerOffice;
  }

  async getBrokerOfficesByCity(cityId: string): Promise<BrokerOffice[]> {
    const city = await this.cityRepository.findOne({ where: { id: cityId } });
    if (!city) {
      throw new NotFoundException(`City with ID ${cityId} not found`);
    }

    return await this.brokerOfficeRepository.find({
      where: { 
        city: { id: cityId },
        isActive: true,
      },
      relations: ['city'],
      order: { name: 'ASC' },
    });
  }

  async getBrokerOfficesByRegion(region: string): Promise<BrokerOffice[]> {
    return await this.brokerOfficeRepository.find({
      where: { 
        city: { region: { name: region } },
        isActive: true,
      },
      relations: ['city', 'city.region'],
      order: { name: 'ASC' },
    });
  }

  async searchBrokerOffices(query: string): Promise<BrokerOffice[]> {
    const queryBuilder = this.brokerOfficeRepository.createQueryBuilder('broker')
      .leftJoinAndSelect('broker.city', 'city')
      .where('broker.isActive = :isActive', { isActive: true })
      .andWhere('(broker.name ILIKE :query OR broker.description ILIKE :query OR city.name ILIKE :query)', 
        { query: `%${query}%` })
      .orderBy('broker.name', 'ASC');

    return await queryBuilder.getMany();
  }
}