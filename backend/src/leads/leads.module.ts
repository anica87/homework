import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { Lead } from '../database/entities/lead.entity';
import { BrokerOffice } from '../database/entities/broker-office.entity';
import { City } from '../database/entities/city.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Lead, BrokerOffice, City])],
  controllers: [LeadsController],
  providers: [LeadsService],
  exports: [LeadsService],
})
export class LeadsModule {}