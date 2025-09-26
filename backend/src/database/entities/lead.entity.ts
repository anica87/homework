import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn } from 'typeorm';
import { BrokerOffice } from './broker-office.entity';
import { City } from './city.entity';
import { PropertyType } from './property-type.entity';
import { PriceRange } from './price-range.entity';

export enum LeadStatus {
  NEW = 'new',
  ASSIGNED = 'assigned',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  VIEWING_SCHEDULED = 'viewing_scheduled',
  OFFER_MADE = 'offer_made',
  CLOSED_WON = 'closed_won',
  CLOSED_LOST = 'closed_lost',
}

export enum LeadPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum ContactMethod {
  EMAIL = 'email',
  PHONE = 'phone',
  SMS = 'sms',
  WHATSAPP = 'whatsapp',
}

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'full_name', length: 255 })
  fullName: string;

  @Column({ name: 'phone_number', length: 20 })
  phoneNumber: string;

  @Column({ name: 'email_address', length: 255 })
  emailAddress: string;

  @Column({ name: 'comment', type: 'text', nullable: true })
  comment: string;

  // Enhanced lead information
  @Column({
    name: 'preferred_contact_method',
    type: 'enum',
    enum: ContactMethod,
    default: ContactMethod.EMAIL,
  })
  preferredContactMethod: ContactMethod;

  @Column({ name: 'best_call_time', length: 50, nullable: true })
  bestCallTime: string; // e.g., 'morning', 'afternoon', 'evening'

  // Property preferences
  @Column({ name: 'min_bedrooms', type: 'integer', nullable: true })
  minBedrooms: number;

  @Column({ name: 'max_bedrooms', type: 'integer', nullable: true })
  maxBedrooms: number;

  @Column({ name: 'preferred_move_date', type: 'date', nullable: true })
  preferredMoveDate: Date;

  // Lead management
  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.NEW,
  })
  status: LeadStatus;

  @Column({
    type: 'enum',
    enum: LeadPriority,
    default: LeadPriority.MEDIUM,
  })
  priority: LeadPriority;

  @Column({ length: 100, nullable: true })
  source: string; // 'website', 'referral', 'social_media', etc.

  @Column({ name: 'assigned_at', type: 'timestamptz', nullable: true })
  assignedAt: Date;

  @Column({ type: 'integer', default: 0 })
  score: number; // Lead scoring 0-100

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date; // Soft delete

  // Relationships
  @Column({ name: 'city_id' })
  cityId: string;

  @Column({ name: 'property_type_id', nullable: true })
  propertyTypeId: string;

  @Column({ name: 'price_range_id', nullable: true })
  priceRangeId: string;

  @Column({ name: 'assigned_broker_id', nullable: true })
  assignedBrokerId: string;

  @ManyToOne(() => City, city => city.leads, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'city_id' })
  city: City;

  @ManyToOne(() => PropertyType, propertyType => propertyType.leads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'property_type_id' })
  propertyType: PropertyType;

  @ManyToOne(() => PriceRange, priceRange => priceRange.leads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'price_range_id' })
  priceRange: PriceRange;

  @ManyToOne(() => BrokerOffice, brokerOffice => brokerOffice.assignedLeads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_broker_id' })
  assignedBroker: BrokerOffice;
}