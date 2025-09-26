import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Lead } from './lead.entity';

@Entity('price_ranges')
export class PriceRange {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string; // e.g., '1M - 2M NOK'

  @Column({ name: 'min_price', type: 'decimal', precision: 15, scale: 2, nullable: true })
  minPrice: number;

  @Column({ name: 'max_price', type: 'decimal', precision: 15, scale: 2, nullable: true })
  maxPrice: number;

  @Column({ length: 3, default: 'NOK' })
  currency: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @OneToMany(() => Lead, lead => lead.priceRange)
  leads: Lead[];
}