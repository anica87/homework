import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { BrokerOffice } from './broker-office.entity';

@Entity('individual_brokers')
export class IndividualBroker {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'first_name', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', length: 100 })
  lastName: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  // Professional information
  @Column({ name: 'license_number', length: 100, unique: true, nullable: true })
  licenseNumber: string;

  @Column({ name: 'years_experience', type: 'integer', nullable: true })
  yearsExperience: number;

  @Column({ type: 'text', array: true, nullable: true })
  specializations: string[]; // Areas of expertise

  @Column({ length: 255, nullable: true })
  languages: string; // Spoken languages

  @Column({ length: 100, nullable: true })
  position: string; // 'agent', 'senior_agent', 'manager', etc.

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @Column({ name: 'office_id', nullable: true })
  officeId: string;

  @ManyToOne(() => BrokerOffice, office => office.brokers, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'office_id' })
  office: BrokerOffice;

  // Note: LeadCommunication relationship will be added when that entity is created
  // @OneToMany(() => LeadCommunication, communication => communication.broker)
  // communications: LeadCommunication[];
}