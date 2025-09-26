import { ApiProperty } from '@nestjs/swagger';

export class CityDto {
  @ApiProperty({ description: 'City ID' })
  id: string;

  @ApiProperty({ description: 'City name' })
  name: string;

  @ApiProperty({ description: 'Region name' })
  region: string;

  @ApiProperty({ description: 'Postal code' })
  postalCode: string;

  @ApiProperty({ description: 'Latitude coordinate' })
  latitude: number;

  @ApiProperty({ description: 'Longitude coordinate' })
  longitude: number;

  @ApiProperty({ description: 'Population count' })
  population: number;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;

  constructor(city: any) {
    this.id = city.id;
    this.name = city.name;
    this.region = city.region?.name || 'Unknown';
    this.postalCode = city.postalCode;
    this.latitude = parseFloat(city.latitude);
    this.longitude = parseFloat(city.longitude);
    this.population = city.population;
    this.createdAt = city.createdAt;
    this.updatedAt = city.updatedAt;
  }
}