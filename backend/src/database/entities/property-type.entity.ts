import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Lead } from './lead.entity';

@Entity('property_types')
export class PropertyType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true })
  name: string; // e.g., 'Apartment', 'House', 'Commercial'

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 50 })
  category: 'residential' | 'commercial' | 'industrial';

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @OneToMany(() => Lead, lead => lead.propertyType)
  leads: Lead[];
}