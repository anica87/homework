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
export class EnhancedDatabaseService implements OnModuleInit {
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
    const regionCount = await this.regionRepository.count();
    if (regionCount > 0) {
      console.log('Enhanced database already seeded, skipping...');
      return;
    }

    console.log('Seeding enhanced Norwegian property database...');

    // Seed in order due to dependencies
    const regions = await this.seedRegions();
    const propertyTypes = await this.seedPropertyTypes();
    const priceRanges = await this.seedPriceRanges();
    const leadSources = await this.seedLeadSources();
    const brokerCompanies = await this.seedBrokerCompanies();
    const cities = await this.seedCities(regions);
    await this.seedBrokerOffices(cities, brokerCompanies);

    console.log('Enhanced database seeding completed!');
  }

  private async seedRegions(): Promise<Region[]> {
    const norwegianRegions = [
      { name: 'Agder', code: 'NO-42' },
      { name: 'Innlandet', code: 'NO-34' },
      { name: 'Møre og Romsdal', code: 'NO-15' },
      { name: 'Nordland', code: 'NO-18' },
      { name: 'Oslo', code: 'NO-03' },
      { name: 'Rogaland', code: 'NO-11' },
      { name: 'Troms og Finnmark', code: 'NO-54' },
      { name: 'Trøndelag', code: 'NO-50' },
      { name: 'Vestfold og Telemark', code: 'NO-38' },
      { name: 'Vestland', code: 'NO-46' },
      { name: 'Viken', code: 'NO-30' },
    ];

    const regions: Region[] = [];
    for (const regionData of norwegianRegions) {
      const region = this.regionRepository.create(regionData);
      const savedRegion = await this.regionRepository.save(region);
      regions.push(savedRegion);
    }

    console.log(`Seeded ${regions.length} Norwegian regions`);
    return regions;
  }

  private async seedPropertyTypes(): Promise<PropertyType[]> {
    const propertyTypesData = [
      { name: 'Apartment', description: 'Multi-story residential building unit', category: 'residential' as const },
      { name: 'House', description: 'Single-family detached house', category: 'residential' as const },
      { name: 'Townhouse', description: 'Multi-story house sharing walls with adjacent units', category: 'residential' as const },
      { name: 'Condominium', description: 'Individually owned residential unit in a building', category: 'residential' as const },
      { name: 'Villa', description: 'Luxury detached house with land', category: 'residential' as const },
      { name: 'Studio', description: 'Single room residential unit', category: 'residential' as const },
      { name: 'Office Space', description: 'Commercial office building or unit', category: 'commercial' as const },
      { name: 'Retail Space', description: 'Commercial retail store or shopping center unit', category: 'commercial' as const },
      { name: 'Warehouse', description: 'Industrial storage and distribution facility', category: 'industrial' as const },
      { name: 'Land Plot', description: 'Undeveloped land for future construction', category: 'residential' as const },
    ];

    const propertyTypes: PropertyType[] = [];
    for (const typeData of propertyTypesData) {
      const propertyType = this.propertyTypeRepository.create(typeData);
      const savedType = await this.propertyTypeRepository.save(propertyType);
      propertyTypes.push(savedType);
    }

    console.log(`Seeded ${propertyTypes.length} property types`);
    return propertyTypes;
  }

  private async seedPriceRanges(): Promise<PriceRange[]> {
    const priceRangesData = [
      { name: 'Under 2M NOK', minPrice: 0, maxPrice: 2000000, currency: 'NOK' },
      { name: '2M - 3M NOK', minPrice: 2000000, maxPrice: 3000000, currency: 'NOK' },
      { name: '3M - 4M NOK', minPrice: 3000000, maxPrice: 4000000, currency: 'NOK' },
      { name: '4M - 5M NOK', minPrice: 4000000, maxPrice: 5000000, currency: 'NOK' },
      { name: '5M - 7M NOK', minPrice: 5000000, maxPrice: 7000000, currency: 'NOK' },
      { name: '7M - 10M NOK', minPrice: 7000000, maxPrice: 10000000, currency: 'NOK' },
      { name: '10M - 15M NOK', minPrice: 10000000, maxPrice: 15000000, currency: 'NOK' },
      { name: 'Above 15M NOK', minPrice: 15000000, maxPrice: null, currency: 'NOK' },
    ];

    const priceRanges: PriceRange[] = [];
    for (const rangeData of priceRangesData) {
      const priceRange = this.priceRangeRepository.create(rangeData);
      const savedRange = await this.priceRangeRepository.save(priceRange);
      priceRanges.push(savedRange);
    }

    console.log(`Seeded ${priceRanges.length} price ranges`);
    return priceRanges;
  }

  private async seedLeadSources(): Promise<LeadSource[]> {
    const leadSourcesData = [
      { name: 'Website Contact Form', category: 'digital' },
      { name: 'Google Ads', category: 'digital', costPerLead: 125.50 },
      { name: 'Facebook Ads', category: 'digital', costPerLead: 89.75 },
      { name: 'Instagram', category: 'digital', costPerLead: 95.25 },
      { name: 'LinkedIn', category: 'digital', costPerLead: 156.00 },
      { name: 'Referral - Friend', category: 'referral' },
      { name: 'Referral - Client', category: 'referral' },
      { name: 'Referral - Partner', category: 'referral' },
      { name: 'Open House', category: 'traditional' },
      { name: 'Print Advertisement', category: 'traditional', costPerLead: 245.80 },
      { name: 'Radio Advertisement', category: 'traditional', costPerLead: 189.60 },
      { name: 'Direct Mail', category: 'traditional', costPerLead: 67.40 },
      { name: 'Cold Call', category: 'traditional' },
      { name: 'Walk-in', category: 'traditional' },
    ];

    const leadSources: LeadSource[] = [];
    for (const sourceData of leadSourcesData) {
      const leadSource = this.leadSourceRepository.create(sourceData);
      const savedSource = await this.leadSourceRepository.save(leadSource);
      leadSources.push(savedSource);
    }

    console.log(`Seeded ${leadSources.length} lead sources`);
    return leadSources;
  }

  private async seedBrokerCompanies(): Promise<BrokerCompany[]> {
    const companiesData = [
      {
        name: 'DNB Eiendom AS',
        registrationNumber: 'NO123456789',
        websiteUrl: 'https://dnbeiendom.no',
        description: 'Leading Norwegian real estate company with nationwide presence',
      },
      {
        name: 'Eiendomsmegler1 AS',
        registrationNumber: 'NO987654321',
        websiteUrl: 'https://eiendomsmegler1.no',
        description: 'Premium real estate services across major Norwegian cities',
      },
      {
        name: 'Krogsveen AS',
        registrationNumber: 'NO456789123',
        websiteUrl: 'https://krogsveen.no',
        description: 'Traditional Norwegian real estate agency with modern approach',
      },
      {
        name: 'Privatmegleren AS',
        registrationNumber: 'NO321654987',
        websiteUrl: 'https://privatmegleren.no',
        description: 'Specialized in residential properties and customer service',
      },
      {
        name: 'Aktiv Eiendomsmegling AS',
        registrationNumber: 'NO789123456',
        websiteUrl: 'https://aktiv.no',
        description: 'Active in all segments of the Norwegian real estate market',
      },
    ];

    const companies: BrokerCompany[] = [];
    for (const companyData of companiesData) {
      const company = this.brokerCompanyRepository.create(companyData);
      const savedCompany = await this.brokerCompanyRepository.save(company);
      companies.push(savedCompany);
    }

    console.log(`Seeded ${companies.length} broker companies`);
    return companies;
  }

  private async seedCities(regions: Region[]): Promise<City[]> {
    // Create a map for quick region lookup
    const regionMap = new Map<string, Region>();
    regions.forEach(region => {
      regionMap.set(region.name, region);
    });

    const norwegianCities = [
      {
        name: 'Oslo',
        regionName: 'Oslo',
        postalCode: '0001',
        latitude: 59.9139,
        longitude: 10.7522,
        population: 697549,
        municipalityCode: '0301',
      },
      {
        name: 'Bergen',
        regionName: 'Vestland',
        postalCode: '5003',
        latitude: 60.3913,
        longitude: 5.3221,
        population: 285911,
        municipalityCode: '4601',
      },
      {
        name: 'Stavanger',
        regionName: 'Rogaland',
        postalCode: '4001',
        latitude: 58.9700,
        longitude: 5.7331,
        population: 144699,
        municipalityCode: '1103',
      },
      {
        name: 'Trondheim',
        regionName: 'Trøndelag',
        postalCode: '7001',
        latitude: 63.4305,
        longitude: 10.3951,
        population: 207595,
        municipalityCode: '5001',
      },
      {
        name: 'Tromsø',
        regionName: 'Troms og Finnmark',
        postalCode: '9001',
        latitude: 69.6492,
        longitude: 18.9553,
        population: 76974,
        municipalityCode: '5401',
      },
      {
        name: 'Drammen',
        regionName: 'Viken',
        postalCode: '3001',
        latitude: 59.7439,
        longitude: 10.2045,
        population: 101827,
        municipalityCode: '3005',
      },
      {
        name: 'Fredrikstad',
        regionName: 'Viken',
        postalCode: '1601',
        latitude: 59.2181,
        longitude: 10.9298,
        population: 83193,
        municipalityCode: '3004',
      },
      {
        name: 'Kristiansand',
        regionName: 'Agder',
        postalCode: '4601',
        latitude: 58.1467,
        longitude: 7.9956,
        population: 65626,
        municipalityCode: '4204',
      },
      {
        name: 'Sandnes',
        regionName: 'Rogaland',
        postalCode: '4001',
        latitude: 58.8518,
        longitude: 5.7362,
        population: 79839,
        municipalityCode: '1108',
      },
      {
        name: 'Asker',
        regionName: 'Viken',
        postalCode: '1383',
        latitude: 59.8434,
        longitude: 10.4359,
        population: 93982,
        municipalityCode: '3020',
      },
    ];

    const cities: City[] = [];
    for (const cityData of norwegianCities) {
      const region = regionMap.get(cityData.regionName);
      if (!region) {
        console.warn(`Region ${cityData.regionName} not found for city ${cityData.name}`);
        continue;
      }

      const city = this.cityRepository.create({
        name: cityData.name,
        postalCode: cityData.postalCode,
        latitude: cityData.latitude,
        longitude: cityData.longitude,
        population: cityData.population,
        municipalityCode: cityData.municipalityCode,
        regionId: region.id,
        isActive: true,
      });

      const savedCity = await this.cityRepository.save(city);
      cities.push(savedCity);
    }

    console.log(`Seeded ${cities.length} Norwegian cities`);
    return cities;
  }

  private async seedBrokerOffices(cities: City[], companies: BrokerCompany[]): Promise<void> {
    // Create maps for quick lookup
    const cityMap = new Map<string, City>();
    cities.forEach(city => {
      cityMap.set(city.name, city);
    });

    const companyMap = new Map<string, BrokerCompany>();
    companies.forEach(company => {
      companyMap.set(company.name, company);
    });

    const brokerOffices = [
      // Oslo offices
      {
        name: 'DNB Eiendom Oslo Sentrum',
        description: 'Leading real estate agency in Oslo with over 20 years of experience',
        contactEmail: 'oslo@dnbeiendom.no',
        contactPhone: '+47 22 12 34 56',
        address: 'Dronningens gate 14, 0152 Oslo',
        websiteUrl: 'https://dnbeiendom.no/oslo',
        latitude: 59.9138,
        longitude: 10.7387,
        licenseNumber: 'RE-OSL-001',
        specialties: ['residential', 'luxury', 'investment'],
        serviceRadiusKm: 30,
        rating: 4.5,
        totalReviews: 127,
        isVerified: true,
        cityName: 'Oslo',
        companyName: 'DNB Eiendom AS',
      },
      {
        name: 'Eiendomsmegler1 Oslo',
        description: 'Premium real estate services in the heart of Oslo',
        contactEmail: 'oslo@eiendomsmegler1.no',
        contactPhone: '+47 22 98 76 54',
        address: 'Karl Johans gate 1, 0154 Oslo',
        websiteUrl: 'https://eiendomsmegler1.no/oslo',
        latitude: 59.9127,
        longitude: 10.7460,
        licenseNumber: 'RE-OSL-002',
        specialties: ['residential', 'commercial'],
        serviceRadiusKm: 25,
        rating: 4.3,
        totalReviews: 89,
        isVerified: true,
        cityName: 'Oslo',
        companyName: 'Eiendomsmegler1 AS',
      },
      // Bergen offices
      {
        name: 'Krogsveen Bergen',
        description: 'Your trusted partner for Bergen real estate',
        contactEmail: 'bergen@krogsveen.no',
        contactPhone: '+47 55 12 34 56',
        address: 'Torgallmenningen 8, 5014 Bergen',
        websiteUrl: 'https://krogsveen.no/bergen',
        latitude: 60.3913,
        longitude: 5.3240,
        licenseNumber: 'RE-BRG-001',
        specialties: ['residential', 'waterfront'],
        serviceRadiusKm: 35,
        rating: 4.6,
        totalReviews: 156,
        isVerified: true,
        cityName: 'Bergen',
        companyName: 'Krogsveen AS',
      },
      // Stavanger offices
      {
        name: 'Privatmegleren Stavanger',
        description: 'Specialized in Stavanger residential properties',
        contactEmail: 'stavanger@privatmegleren.no',
        contactPhone: '+47 51 12 34 56',
        address: 'Kirkegata 15, 4006 Stavanger',
        websiteUrl: 'https://privatmegleren.no/stavanger',
        latitude: 58.9699,
        longitude: 5.7331,
        licenseNumber: 'RE-STV-001',
        specialties: ['residential', 'energy'],
        serviceRadiusKm: 40,
        rating: 4.2,
        totalReviews: 73,
        isVerified: true,
        cityName: 'Stavanger',
        companyName: 'Privatmegleren AS',
      },
      // Trondheim offices
      {
        name: 'Aktiv Eiendom Trondheim',
        description: 'Central Norway real estate specialists',
        contactEmail: 'trondheim@aktiv.no',
        contactPhone: '+47 73 12 34 56',
        address: 'Munkegata 19, 7011 Trondheim',
        websiteUrl: 'https://aktiv.no/trondheim',
        latitude: 63.4305,
        longitude: 10.3955,
        licenseNumber: 'RE-TRD-001',
        specialties: ['residential', 'student'],
        serviceRadiusKm: 45,
        rating: 4.4,
        totalReviews: 92,
        isVerified: true,
        cityName: 'Trondheim',
        companyName: 'Aktiv Eiendomsmegling AS',
      },
      // Additional offices for diversity
      {
        name: 'DNB Eiendom Bergen Vest',
        description: 'Serving western Bergen and surrounding areas',
        contactEmail: 'bergenvest@dnbeiendom.no',
        contactPhone: '+47 55 87 65 43',
        address: 'Nesttunveien 12, 5221 Nesttun',
        websiteUrl: 'https://dnbeiendom.no/bergen-vest',
        latitude: 60.3500,
        longitude: 5.2800,
        licenseNumber: 'RE-BRG-002',
        specialties: ['residential', 'family'],
        serviceRadiusKm: 30,
        rating: 4.1,
        totalReviews: 45,
        isVerified: false,
        cityName: 'Bergen',
        companyName: 'DNB Eiendom AS',
      },
    ];

    for (const officeData of brokerOffices) {
      const city = cityMap.get(officeData.cityName);
      const company = companyMap.get(officeData.companyName);
      
      if (!city) {
        console.warn(`City ${officeData.cityName} not found for office ${officeData.name}`);
        continue;
      }
      
      if (!company) {
        console.warn(`Company ${officeData.companyName} not found for office ${officeData.name}`);
        continue;
      }

      const office = this.brokerOfficeRepository.create({
        name: officeData.name,
        description: officeData.description,
        contactEmail: officeData.contactEmail,
        contactPhone: officeData.contactPhone,
        address: officeData.address,
        websiteUrl: officeData.websiteUrl,
        latitude: officeData.latitude,
        longitude: officeData.longitude,
        licenseNumber: officeData.licenseNumber,
        specialties: officeData.specialties,
        serviceRadiusKm: officeData.serviceRadiusKm,
        rating: officeData.rating,
        totalReviews: officeData.totalReviews,
        isVerified: officeData.isVerified,
        cityId: city.id,
        companyId: company.id,
        isActive: true,
      });

      await this.brokerOfficeRepository.save(office);
    }

    console.log(`Seeded ${brokerOffices.length} broker offices`);
  }
}