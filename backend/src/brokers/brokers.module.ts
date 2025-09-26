import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrokersController } from './brokers.controller';
import { BrokersService } from './brokers.service';
import { BrokerOffice } from '../database/entities/broker-office.entity';
import { City } from '../database/entities/city.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BrokerOffice, City])],
  controllers: [BrokersController],
  providers: [BrokersService],
  exports: [BrokersService],
})
export class BrokersModule {}