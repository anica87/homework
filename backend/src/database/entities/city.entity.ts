import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Lead } from './lead.entity';
import { Region } from './region.entity';
import { BrokerOffice } from './broker-office.entity';

@Entity('cities')
export class City {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ name: 'postal_code', length: 10, nullable: true })
  postalCode: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column({ type: 'integer', default: 0 })
  population: number;

  @Column({ name: 'municipality_code', length: 10, nullable: true })
  municipalityCode: string; // Norwegian municipality code

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @Column({ name: 'region_id' })
  regionId: string;

  @ManyToOne(() => Region, region => region.cities, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'region_id' })
  region: Region;

  @OneToMany(() => Lead, lead => lead.city)
  leads: Lead[];

  @OneToMany(() => BrokerOffice, office => office.city)
  brokerOffices: BrokerOffice[];
}