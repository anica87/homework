import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, DeleteDateColumn } from 'typeorm';
import { City } from './city.entity';
import { Lead } from './lead.entity';
import { BrokerCompany } from './broker-company.entity';
import { IndividualBroker } from './individual-broker.entity';

@Entity('broker_offices')
export class BrokerOffice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'contact_email', length: 255 })
  contactEmail: string;

  @Column({ name: 'contact_phone', length: 20 })
  contactPhone: string;

  @Column({ length: 500, nullable: true })
  address: string;

  @Column({ name: 'website_url', length: 255, nullable: true })
  websiteUrl: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column({ name: 'license_number', length: 100, nullable: true })
  licenseNumber: string; // Norwegian real estate license

  @Column({ type: 'text', array: true, nullable: true })
  specialties: string[]; // Array of specialties: ['residential', 'commercial', 'luxury']

  @Column({ name: 'service_radius_km', type: 'integer', default: 25 })
  serviceRadiusKm: number; // Service radius in kilometers

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.0 })
  rating: number;

  @Column({ name: 'total_reviews', type: 'integer', default: 0 })
  totalReviews: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'is_verified', type: 'boolean', default: false })
  isVerified: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;

  // Relationships
  @Column({ name: 'company_id' })
  companyId: string;

  @Column({ name: 'city_id' })
  cityId: string;

  @ManyToOne(() => BrokerCompany, company => company.offices, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'company_id' })
  company: BrokerCompany;

  @ManyToOne(() => City, city => city.brokerOffices, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'city_id' })
  city: City;

  @OneToMany(() => Lead, lead => lead.assignedBroker)
  assignedLeads: Lead[];

  @OneToMany(() => IndividualBroker, broker => broker.office)
  brokers: IndividualBroker[];
}