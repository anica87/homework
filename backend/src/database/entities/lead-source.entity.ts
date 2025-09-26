import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('lead_sources')
export class LeadSource {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true })
  name: string; // 'Website Form', 'Google Ads', 'Facebook', etc.

  @Column({ length: 50, nullable: true })
  category: string; // 'digital', 'referral', 'traditional'

  @Column({ name: 'cost_per_lead', type: 'decimal', precision: 10, scale: 2, nullable: true })
  costPerLead: number; // Marketing cost per lead

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}