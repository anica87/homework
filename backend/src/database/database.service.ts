import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { City } from './entities/city.entity';
import { BrokerOffice } from './entities/broker-office.entity';
import { Region } from './entities/region.entity';
import { PropertyType } from './entities/property-type.entity';
import { PriceRange } from './entities/price-range.entity';
import { BrokerCompany } from './entities/broker-company.entity';
import { LeadSource } from './entities/lead-source.entity';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(
    @InjectRepository(City)
    private cityRepository: Repository<City>,
    @InjectRepository(BrokerOffice)
    private brokerOfficeRepository: Repository<BrokerOffice>,
    @InjectRepository(Region)
    private regionRepository: Repository<Region>,
    @InjectRepository(PropertyType)
    private propertyTypeRepository: Repository<PropertyType>,
    @InjectRepository(PriceRange)
    private priceRangeRepository: Repository<PriceRange>,
    @InjectRepository(BrokerCompany)
    private brokerCompanyRepository: Repository<BrokerCompany>,
    @InjectRepository(LeadSource)
    private leadSourceRepository: Repository<LeadSource>,
  ) {}

  async onModuleInit() {
    await this.seedData();
  }

  private async seedData() {
    // Check if data already exists
    const cityCount = await this.cityRepository.count();
    if (cityCount > 0) {
      console.log('Database already seeded, skipping...');
      return;
    }

    console.log('Seeding database with Norwegian cities and broker offices...');

    // Use original seeding approach for backward compatibility
    const cities = await this.seedCities();
    await this.seedBrokerOffices(cities);

    console.log('Database seeding completed!');
  }

  private async seedCities(): Promise<City[]> {
    // First create a default region for backward compatibility
    let defaultRegion = await this.regionRepository.findOne({ where: { name: 'Oslo' } });
    if (!defaultRegion) {
      defaultRegion = this.regionRepository.create({
        name: 'Oslo',
        code: 'NO-03',
      });
      defaultRegion = await this.regionRepository.save(defaultRegion);
    }

    const norwegianCities = [
      {
        name: 'Oslo',
        postalCode: '0001',
        latitude: 59.9139,
        longitude: 10.7522,
        population: 697549,
        isActive: true,
        regionId: defaultRegion.id,
      },
      {
        name: 'Bergen',
        postalCode: '5003',
        latitude: 60.3913,
        longitude: 5.3221,
        population: 285911,
        isActive: true,
        regionId: defaultRegion.id,
      },
      {
        name: 'Stavanger',
        postalCode: '4001',
        latitude: 58.9700,
        longitude: 5.7331,
        population: 144699,
        isActive: true,
        regionId: defaultRegion.id,
      },
      {
        name: 'Trondheim',
        postalCode: '7001',
        latitude: 63.4305,
        longitude: 10.3951,
        population: 207595,
        isActive: true,
        regionId: defaultRegion.id,
      },
      {
        name: 'Tromsø',
        postalCode: '9001',
        latitude: 69.6492,
        longitude: 18.9553,
        population: 76974,
        isActive: true,
        regionId: defaultRegion.id,
      },
      {
        name: 'Drammen',
        postalCode: '3001',
        latitude: 59.7439,
        longitude: 10.2045,
        population: 101827,
        isActive: true,
        regionId: defaultRegion.id,
      },
      {
        name: 'Fredrikstad',
        postalCode: '1601',
        latitude: 59.2181,
        longitude: 10.9298,
        population: 83193,
        isActive: true,
        regionId: defaultRegion.id,
      },
      {
        name: 'Kristiansand',
        postalCode: '4601',
        latitude: 58.1467,
        longitude: 7.9956,
        population: 65626,
        isActive: true,
        regionId: defaultRegion.id,
      },
    ];

    const cities: City[] = [];
    for (const cityData of norwegianCities) {
      const city = this.cityRepository.create(cityData);
      const savedCity = await this.cityRepository.save(city);
      cities.push(savedCity);
    }

    return cities;
  }

  private async seedBrokerOffices(cities: City[]): Promise<void> {
    // First create a default company for backward compatibility
    let defaultCompany = await this.brokerCompanyRepository.findOne({ where: { name: 'Default Real Estate AS' } });
    if (!defaultCompany) {
      defaultCompany = this.brokerCompanyRepository.create({
        name: 'Default Real Estate AS',
        registrationNumber: 'NO000000000',
        description: 'Default company for legacy broker offices',
        isActive: true,
      });
      defaultCompany = await this.brokerCompanyRepository.save(defaultCompany);
    }

    const brokerOffices = [
      // Oslo offices
      {
        name: 'Eiendomsmegler1 Oslo',
        description: 'Leading real estate agency in Oslo with over 20 years of experience',
        contactEmail: 'oslo@eiendomsmegler1.no',
        contactPhone: '+47 22 12 34 56',
        address: 'Karl Johans gate 1, 0154 Oslo',
        websiteUrl: 'https://eiendomsmegler1.no',
        latitude: 59.9127,
        longitude: 10.7460,
        cityId: cities.find(c => c.name === 'Oslo')?.id,
        companyId: defaultCompany.id,
        isActive: true,
      },
      {
        name: 'DNB Eiendom Oslo',
        description: 'Professional property services in the heart of Oslo',
        contactEmail: 'oslo@dnbeiendom.no',
        contactPhone: '+47 22 98 76 54',
        address: 'Dronningens gate 14, 0152 Oslo',
        websiteUrl: 'https://dnbeiendom.no',
        latitude: 59.9138,
        longitude: 10.7387,
        cityId: cities.find(c => c.name === 'Oslo')?.id,
        companyId: defaultCompany.id,
        isActive: true,
      },
      // Bergen offices
      {
        name: 'Vestland Eiendom Bergen',
        description: 'Your trusted partner for Bergen real estate',
        contactEmail: 'bergen@vestlandeiendom.no',
        contactPhone: '+47 55 12 34 56',
        address: 'Torgallmenningen 8, 5014 Bergen',
        websiteUrl: 'https://vestlandeiendom.no',
        latitude: 60.3913,
        longitude: 5.3240,
        cityId: cities.find(c => c.name === 'Bergen')?.id,
        companyId: defaultCompany.id,
        isActive: true,
      },
      // Stavanger offices
      {
        name: 'Rogaland Bolig Stavanger',
        description: 'Specialized in Stavanger residential properties',
        contactEmail: 'stavanger@rogalandbolig.no',
        contactPhone: '+47 51 12 34 56',
        address: 'Kirkegata 15, 4006 Stavanger',
        websiteUrl: 'https://rogalandbolig.no',
        latitude: 58.9699,
        longitude: 5.7331,
        cityId: cities.find(c => c.name === 'Stavanger')?.id,
        companyId: defaultCompany.id,
        isActive: true,
      },
      // Trondheim offices
      {
        name: 'Midt-Norge Eiendom',
        description: 'Central Norway real estate specialists',
        contactEmail: 'trondheim@midtnorgeeiendom.no',
        contactPhone: '+47 73 12 34 56',
        address: 'Munkegata 19, 7011 Trondheim',
        websiteUrl: 'https://midtnorgeeiendom.no',
        latitude: 63.4305,
        longitude: 10.3955,
        cityId: cities.find(c => c.name === 'Trondheim')?.id,
        companyId: defaultCompany.id,
        isActive: true,
      },
      // Additional offices in Oslo (to show multiple offices in same city)
      {
        name: 'Krogsveen Oslo Sentrum',
        description: 'Premium real estate services in Oslo center',
        contactEmail: 'sentrum@krogsveen.no',
        contactPhone: '+47 22 87 65 43',
        address: 'Stortingsgata 20, 0161 Oslo',
        websiteUrl: 'https://krogsveen.no',
        latitude: 59.9131,
        longitude: 10.7413,
        cityId: cities.find(c => c.name === 'Oslo')?.id,
        companyId: defaultCompany.id,
        isActive: true,
      },
    ];

    for (const officeData of brokerOffices) {
      const office = this.brokerOfficeRepository.create(officeData);
      await this.brokerOfficeRepository.save(office);
    }
  }
}