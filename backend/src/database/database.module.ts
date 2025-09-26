import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lead } from './entities/lead.entity';
import { City } from './entities/city.entity';
import { BrokerOffice } from './entities/broker-office.entity';
import { Region } from './entities/region.entity';
import { PropertyType } from './entities/property-type.entity';
import { PriceRange } from './entities/price-range.entity';
import { BrokerCompany } from './entities/broker-company.entity';
import { IndividualBroker } from './entities/individual-broker.entity';
import { LeadCommunication } from './entities/lead-communication.entity';
import { LeadActivity } from './entities/lead-activity.entity';
import { LeadSource } from './entities/lead-source.entity';
import { DatabaseService } from './database.service';
import { EnhancedDatabaseService } from './enhanced-database.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      // Core entities
      Lead,
      City,
      BrokerOffice,
      // Enhanced entities
      Region,
      PropertyType,
      PriceRange,
      BrokerCompany,
      IndividualBroker,
      LeadCommunication,
      LeadActivity,
      LeadSource,
    ]),
  ],
  providers: [
    // DatabaseService, // Disabled - using enhanced service instead
    EnhancedDatabaseService, // New enhanced service with proper regions
  ],
  exports: [
    // DatabaseService, // Disabled 
    EnhancedDatabaseService,
    TypeOrmModule,
  ],
})
export class DatabaseModule {}