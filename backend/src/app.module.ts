import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeadsModule } from './leads/leads.module';
import { CitiesModule } from './cities/cities.module';
import { BrokersModule } from './brokers/brokers.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT) || 5432,
      username: process.env.DATABASE_USER || 'plyo_user',
      password: process.env.DATABASE_PASSWORD || 'plyo_password',
      database: process.env.DATABASE_NAME || 'plyo_leads',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: process.env.NODE_ENV === 'development',
      logging: process.env.NODE_ENV === 'development',
    }),
    DatabaseModule,
    LeadsModule,
    CitiesModule,
    BrokersModule,
  ],
})
export class AppModule {}