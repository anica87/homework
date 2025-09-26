import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Lead } from './lead.entity';
import { IndividualBroker } from './individual-broker.entity';
import { BrokerOffice } from './broker-office.entity';

export enum CommunicationType {
  EMAIL = 'email',
  PHONE_CALL = 'phone_call',
  SMS = 'sms',
  MEETING = 'meeting',
  VIEWING = 'viewing',
  OTHER = 'other',
}

export enum CommunicationDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
}

@Entity('lead_communications')
export class LeadCommunication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'communication_type',
    type: 'enum',
    enum: CommunicationType,
  })
  communicationType: CommunicationType;

  @Column({
    type: 'enum',
    enum: CommunicationDirection,
  })
  direction: CommunicationDirection;

  @Column({ length: 255, nullable: true })
  subject: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ length: 100, nullable: true })
  outcome: string; // 'interested', 'not_interested', 'follow_up_required', etc.

  @Column({ name: 'scheduled_at', type: 'timestamptz', nullable: true })
  scheduledAt: Date;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @Column({ name: 'lead_id' })
  leadId: string;

  @Column({ name: 'broker_id', nullable: true })
  brokerId: string;

  @Column({ name: 'office_id', nullable: true })
  officeId: string;

  @ManyToOne(() => Lead, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead;

  @ManyToOne(() => IndividualBroker, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'broker_id' })
  broker: IndividualBroker;

  @ManyToOne(() => BrokerOffice, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'office_id' })
  office: BrokerOffice;
}