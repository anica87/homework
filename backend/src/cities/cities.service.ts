import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { City } from '../database/entities/city.entity';

@Injectable()
export class CitiesService {
  constructor(
    @InjectRepository(City)
    private cityRepository: Repository<City>,
  ) {}

  async searchCities(query: string, limit: number = 10): Promise<City[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return await this.cityRepository.find({
      where: [
        { name: Like(`%${query}%`) },
      ],
      relations: ['region'],
      order: { name: 'ASC' },
      take: limit,
    });
  }

  async getAllCities(): Promise<City[]> {
    return await this.cityRepository.find({
      relations: ['region'],
      order: { name: 'ASC' },
    });
  }

  async getCityById(id: string): Promise<City | null> {
    return await this.cityRepository.findOne({
      where: { id },
      relations: ['region'],
    });
  }

  async getCitiesByRegion(region: string): Promise<City[]> {
    return await this.cityRepository.find({
      where: { 
        region: { 
          name: Like(`%${region}%`) 
        } 
      },
      relations: ['region'],
      order: { name: 'ASC' },
    });
  }
}