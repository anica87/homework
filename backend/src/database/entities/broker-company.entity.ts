import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { BrokerOffice } from './broker-office.entity';

@Entity('broker_companies')
export class BrokerCompany {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255, unique: true })
  name: string;

  @Column({ name: 'registration_number', length: 50, nullable: true })
  registrationNumber: string; // Norwegian business registration

  @Column({ name: 'website_url', length: 255, nullable: true })
  websiteUrl: string;

  @Column({ name: 'logo_url', length: 500, nullable: true })
  logoUrl: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @OneToMany(() => BrokerOffice, office => office.company)
  offices: BrokerOffice[];
}