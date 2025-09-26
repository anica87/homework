-- Migration: Enhanced Norwegian Property Lead Capture System Database
-- Version: 2.0
-- Date: 2025-09-26
-- Description: Comprehensive normalized database schema

-- Create extension for UUID generation and text search
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =========================================
-- 1. GEOGRAPHIC ENTITIES
-- =========================================

-- Create regions table
CREATE TABLE IF NOT EXISTS regions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE, -- e.g., 'NO-03' for Oslo
    country_code VARCHAR(2) DEFAULT 'NO',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enhanced cities table
CREATE TABLE IF NOT EXISTS cities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    postal_code VARCHAR(10),
    region_id UUID NOT NULL,
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    population INTEGER DEFAULT 0,
    municipality_code VARCHAR(10), -- Norwegian municipality code
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_cities_region FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE RESTRICT,
    CONSTRAINT unique_city_postal UNIQUE(name, postal_code),
    CONSTRAINT chk_cities_latitude CHECK (latitude >= -90 AND latitude <= 90),
    CONSTRAINT chk_cities_longitude CHECK (longitude >= -180 AND longitude <= 180)
);

-- =========================================
-- 2. PROPERTY-RELATED ENTITIES
-- =========================================

-- Property types lookup table
CREATE TABLE IF NOT EXISTS property_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE, -- e.g., 'Apartment', 'House', 'Commercial'
    description TEXT,
    category VARCHAR(50) NOT NULL CHECK (category IN ('residential', 'commercial', 'industrial')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Price ranges lookup table
CREATE TABLE IF NOT EXISTS price_ranges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL, -- e.g., '1M - 2M NOK'
    min_price DECIMAL(15, 2), -- Minimum price in NOK
    max_price DECIMAL(15, 2), -- Maximum price in NOK
    currency VARCHAR(3) DEFAULT 'NOK',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_price_ranges_valid CHECK (min_price <= max_price OR (min_price IS NULL OR max_price IS NULL))
);

-- Lead sources lookup table
CREATE TABLE IF NOT EXISTS lead_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE, -- 'Website Form', 'Google Ads', 'Facebook', etc.
    category VARCHAR(50), -- 'digital', 'referral', 'traditional'
    cost_per_lead DECIMAL(10, 2), -- Marketing cost per lead
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Contact preferences lookup table
CREATE TABLE IF NOT EXISTS contact_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    method VARCHAR(20) NOT NULL UNIQUE CHECK (method IN ('email', 'phone', 'sms', 'whatsapp')),
    priority INTEGER DEFAULT 1, -- 1 = highest priority
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- 3. BROKER & OFFICE MANAGEMENT
-- =========================================

-- Broker companies table
CREATE TABLE IF NOT EXISTS broker_companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    registration_number VARCHAR(50), -- Norwegian business registration
    website_url VARCHAR(255),
    logo_url VARCHAR(500),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enhanced broker offices table
CREATE TABLE IF NOT EXISTS broker_offices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Company relationship
    company_id UUID NOT NULL,
    
    -- Contact information
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    address VARCHAR(500),
    website_url VARCHAR(255),
    
    -- Geographic data
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    city_id UUID NOT NULL,
    
    -- Business information
    license_number VARCHAR(100), -- Norwegian real estate license
    specialties TEXT[], -- Array of specialties: ['residential', 'commercial', 'luxury']
    service_radius_km INTEGER DEFAULT 25, -- Service radius in kilometers
    
    -- Performance metrics
    rating DECIMAL(3, 2) DEFAULT 0.0,
    total_reviews INTEGER DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    
    -- Constraints
    CONSTRAINT fk_broker_offices_company FOREIGN KEY (company_id) REFERENCES broker_companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_broker_offices_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE RESTRICT,
    CONSTRAINT chk_broker_offices_rating CHECK (rating >= 0 AND rating <= 5.0),
    CONSTRAINT chk_broker_offices_latitude CHECK (latitude >= -90 AND latitude <= 90),
    CONSTRAINT chk_broker_offices_longitude CHECK (longitude >= -180 AND longitude <= 180),
    CONSTRAINT chk_broker_offices_email CHECK (contact_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Individual brokers table
CREATE TABLE IF NOT EXISTS individual_brokers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    
    -- Professional information
    license_number VARCHAR(100) UNIQUE, -- Individual broker license
    years_experience INTEGER CHECK (years_experience >= 0),
    specializations TEXT[], -- Areas of expertise
    languages VARCHAR(255), -- Spoken languages
    
    -- Office relationship
    office_id UUID,
    position VARCHAR(100), -- 'agent', 'senior_agent', 'manager', etc.
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_individual_brokers_office FOREIGN KEY (office_id) REFERENCES broker_offices(id) ON DELETE SET NULL,
    CONSTRAINT chk_individual_brokers_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- =========================================
-- 4. ENHANCED LEADS TABLE
-- =========================================

-- Enhanced leads table with comprehensive lead management
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    email_address VARCHAR(255) NOT NULL,
    comment TEXT,
    
    -- Enhanced lead information
    preferred_contact_method VARCHAR(20) DEFAULT 'email' CHECK (preferred_contact_method IN ('email', 'phone', 'sms', 'whatsapp')),
    best_call_time VARCHAR(50), -- e.g., 'morning', 'afternoon', 'evening'
    
    -- Property preferences
    property_type_id UUID,
    price_range_id UUID,
    min_bedrooms INTEGER CHECK (min_bedrooms >= 0),
    max_bedrooms INTEGER CHECK (max_bedrooms >= 0),
    preferred_move_date DATE,
    
    -- Lead management
    status VARCHAR(50) DEFAULT 'new' CHECK (status IN (
        'new', 'assigned', 'contacted', 'qualified', 
        'viewing_scheduled', 'offer_made', 'closed_won', 'closed_lost'
    )),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    source VARCHAR(100), -- 'website', 'referral', 'social_media', etc.
    
    -- Geographic preferences
    city_id UUID NOT NULL,
    
    -- Assignment
    assigned_broker_id UUID,
    assigned_at TIMESTAMP WITH TIME ZONE,
    
    -- Lead scoring
    score INTEGER DEFAULT 0 CHECK (score >= 0 AND score <= 100),
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE, -- Soft delete
    
    -- Constraints
    CONSTRAINT fk_leads_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE RESTRICT,
    CONSTRAINT fk_leads_property_type FOREIGN KEY (property_type_id) REFERENCES property_types(id) ON DELETE SET NULL,
    CONSTRAINT fk_leads_price_range FOREIGN KEY (price_range_id) REFERENCES price_ranges(id) ON DELETE SET NULL,
    CONSTRAINT fk_leads_assigned_broker FOREIGN KEY (assigned_broker_id) REFERENCES broker_offices(id) ON DELETE SET NULL,
    CONSTRAINT chk_leads_email CHECK (email_address ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_leads_phone CHECK (phone_number ~* '^\+?[1-9]\d{1,14}$'),
    CONSTRAINT chk_leads_bedrooms CHECK (min_bedrooms <= max_bedrooms OR (min_bedrooms IS NULL OR max_bedrooms IS NULL))
);

-- =========================================
-- 5. LEAD MANAGEMENT & COMMUNICATION
-- =========================================

-- Lead communications tracking
CREATE TABLE IF NOT EXISTS lead_communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL,
    broker_id UUID,
    office_id UUID,
    
    communication_type VARCHAR(20) NOT NULL CHECK (communication_type IN (
        'email', 'phone_call', 'sms', 'meeting', 'viewing', 'other'
    )),
    direction VARCHAR(10) NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    
    subject VARCHAR(255),
    content TEXT,
    outcome VARCHAR(100), -- 'interested', 'not_interested', 'follow_up_required', etc.
    
    scheduled_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_lead_communications_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    CONSTRAINT fk_lead_communications_broker FOREIGN KEY (broker_id) REFERENCES individual_brokers(id) ON DELETE SET NULL,
    CONSTRAINT fk_lead_communications_office FOREIGN KEY (office_id) REFERENCES broker_offices(id) ON DELETE SET NULL
);

-- Lead assignment tracking
CREATE TABLE IF NOT EXISTS lead_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL,
    from_office_id UUID,
    to_office_id UUID NOT NULL,
    assigned_by UUID,
    
    assignment_reason TEXT,
    assignment_type VARCHAR(20) DEFAULT 'manual' CHECK (assignment_type IN (
        'manual', 'automatic', 'geographic', 'specialty'
    )),
    
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN (
        'active', 'transferred', 'completed', 'cancelled'
    )),
    
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_lead_assignments_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    CONSTRAINT fk_lead_assignments_from_office FOREIGN KEY (from_office_id) REFERENCES broker_offices(id) ON DELETE SET NULL,
    CONSTRAINT fk_lead_assignments_to_office FOREIGN KEY (to_office_id) REFERENCES broker_offices(id) ON DELETE RESTRICT,
    CONSTRAINT fk_lead_assignments_assigned_by FOREIGN KEY (assigned_by) REFERENCES individual_brokers(id) ON DELETE SET NULL
);

-- Lead activity audit trail
CREATE TABLE IF NOT EXISTS lead_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL,
    activity_type VARCHAR(50) NOT NULL, -- 'created', 'assigned', 'contacted', 'updated'
    description TEXT,
    metadata JSONB, -- Flexible metadata storage
    performed_by UUID,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_lead_activities_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    CONSTRAINT fk_lead_activities_performed_by FOREIGN KEY (performed_by) REFERENCES individual_brokers(id) ON DELETE SET NULL
);

-- =========================================
-- 6. PERFORMANCE INDEXES
-- =========================================

-- Geographic indexes
CREATE INDEX IF NOT EXISTS idx_regions_code ON regions(code);
CREATE INDEX IF NOT EXISTS idx_cities_region_id ON cities(region_id);
CREATE INDEX IF NOT EXISTS idx_cities_name_trgm ON cities USING gin(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_cities_postal_code ON cities(postal_code);
CREATE INDEX IF NOT EXISTS idx_cities_active ON cities(is_active) WHERE is_active = true;

-- Broker office indexes
CREATE INDEX IF NOT EXISTS idx_broker_offices_company_active ON broker_offices(company_id, is_active);
CREATE INDEX IF NOT EXISTS idx_broker_offices_city_id ON broker_offices(city_id);
CREATE INDEX IF NOT EXISTS idx_broker_offices_active ON broker_offices(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_broker_offices_verified ON broker_offices(is_verified) WHERE is_verified = true;
CREATE INDEX IF NOT EXISTS idx_broker_offices_rating ON broker_offices(rating DESC) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_broker_offices_specialties ON broker_offices USING gin(specialties);

-- Individual broker indexes
CREATE INDEX IF NOT EXISTS idx_individual_brokers_office_id ON individual_brokers(office_id);
CREATE INDEX IF NOT EXISTS idx_individual_brokers_email ON individual_brokers(email);
CREATE INDEX IF NOT EXISTS idx_individual_brokers_license ON individual_brokers(license_number);
CREATE INDEX IF NOT EXISTS idx_individual_brokers_active ON individual_brokers(is_active) WHERE is_active = true;

-- Lead management indexes
CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_broker ON leads(assigned_broker_id) WHERE assigned_broker_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_leads_city_status ON leads(city_id, status);
CREATE INDEX IF NOT EXISTS idx_leads_priority_score ON leads(priority, score DESC);
CREATE INDEX IF NOT EXISTS idx_leads_source_date ON leads(source, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email_address);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone_number);
CREATE INDEX IF NOT EXISTS idx_leads_property_type ON leads(property_type_id);
CREATE INDEX IF NOT EXISTS idx_leads_price_range ON leads(price_range_id);
CREATE INDEX IF NOT EXISTS idx_leads_active ON leads(deleted_at) WHERE deleted_at IS NULL;

-- Communication indexes
CREATE INDEX IF NOT EXISTS idx_lead_communications_lead_date ON lead_communications(lead_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lead_communications_broker_date ON lead_communications(broker_id, created_at DESC) WHERE broker_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lead_communications_office_date ON lead_communications(office_id, created_at DESC) WHERE office_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lead_communications_type ON lead_communications(communication_type);

-- Assignment indexes
CREATE INDEX IF NOT EXISTS idx_lead_assignments_lead_status ON lead_assignments(lead_id, status);
CREATE INDEX IF NOT EXISTS idx_lead_assignments_office_date ON lead_assignments(to_office_id, assigned_at DESC);
CREATE INDEX IF NOT EXISTS idx_lead_assignments_active ON lead_assignments(status) WHERE status = 'active';

-- Activity indexes
CREATE INDEX IF NOT EXISTS idx_lead_activities_lead_date ON lead_activities(lead_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lead_activities_type_date ON lead_activities(activity_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lead_activities_performer ON lead_activities(performed_by) WHERE performed_by IS NOT NULL;

-- Lookup table indexes
CREATE INDEX IF NOT EXISTS idx_property_types_category ON property_types(category);
CREATE INDEX IF NOT EXISTS idx_property_types_active ON property_types(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_price_ranges_active ON price_ranges(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_lead_sources_category ON lead_sources(category);
CREATE INDEX IF NOT EXISTS idx_lead_sources_active ON lead_sources(is_active) WHERE is_active = true;

-- =========================================
-- 7. FUNCTIONS AND TRIGGERS
-- =========================================

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to create lead activity on lead changes
CREATE OR REPLACE FUNCTION create_lead_activity()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO lead_activities (lead_id, activity_type, description, metadata)
        VALUES (NEW.id, 'created', 'Lead created', row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO lead_activities (lead_id, activity_type, description, metadata)
        VALUES (NEW.id, 'updated', 'Lead updated', jsonb_build_object('old', row_to_json(OLD), 'new', row_to_json(NEW)));
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Triggers to automatically update the updated_at column
CREATE TRIGGER update_regions_updated_at BEFORE UPDATE ON regions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cities_updated_at BEFORE UPDATE ON cities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_property_types_updated_at BEFORE UPDATE ON property_types
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_price_ranges_updated_at BEFORE UPDATE ON price_ranges
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lead_sources_updated_at BEFORE UPDATE ON lead_sources
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_broker_companies_updated_at BEFORE UPDATE ON broker_companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_broker_offices_updated_at BEFORE UPDATE ON broker_offices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_individual_brokers_updated_at BEFORE UPDATE ON individual_brokers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lead_communications_updated_at BEFORE UPDATE ON lead_communications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lead_assignments_updated_at BEFORE UPDATE ON lead_assignments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Triggers for lead activity tracking
CREATE TRIGGER create_lead_activity_trigger 
    AFTER INSERT OR UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION create_lead_activity();

-- =========================================
-- 8. INITIAL DATA SEEDING
-- =========================================

-- Insert Norwegian regions
INSERT INTO regions (name, code) VALUES 
('Agder', 'NO-42'),
('Innlandet', 'NO-34'),
('Møre og Romsdal', 'NO-15'),
('Nordland', 'NO-18'),
('Oslo', 'NO-03'),
('Rogaland', 'NO-11'),
('Troms og Finnmark', 'NO-54'),
('Trøndelag', 'NO-50'),
('Vestfold og Telemark', 'NO-38'),
('Vestland', 'NO-46'),
('Viken', 'NO-30')
ON CONFLICT (code) DO NOTHING;

-- Insert common property types
INSERT INTO property_types (name, description, category) VALUES 
('Apartment', 'Multi-story residential building unit', 'residential'),
('House', 'Single-family detached house', 'residential'),
('Townhouse', 'Multi-story house sharing walls with adjacent units', 'residential'),
('Condominium', 'Individually owned residential unit in a building', 'residential'),
('Villa', 'Luxury detached house with land', 'residential'),
('Studio', 'Single room residential unit', 'residential'),
('Office Space', 'Commercial office building or unit', 'commercial'),
('Retail Space', 'Commercial retail store or shopping center unit', 'commercial'),
('Warehouse', 'Industrial storage and distribution facility', 'industrial'),
('Land Plot', 'Undeveloped land for future construction', 'residential')
ON CONFLICT (name) DO NOTHING;

-- Insert price ranges (Norwegian market)
INSERT INTO price_ranges (name, min_price, max_price, currency) VALUES 
('Under 2M NOK', 0, 2000000, 'NOK'),
('2M - 3M NOK', 2000000, 3000000, 'NOK'),
('3M - 4M NOK', 3000000, 4000000, 'NOK'),
('4M - 5M NOK', 4000000, 5000000, 'NOK'),
('5M - 7M NOK', 5000000, 7000000, 'NOK'),
('7M - 10M NOK', 7000000, 10000000, 'NOK'),
('10M - 15M NOK', 10000000, 15000000, 'NOK'),
('Above 15M NOK', 15000000, NULL, 'NOK')
ON CONFLICT (name) DO NOTHING;

-- Insert common lead sources
INSERT INTO lead_sources (name, category) VALUES 
('Website Contact Form', 'digital'),
('Google Ads', 'digital'),
('Facebook Ads', 'digital'),
('Instagram', 'digital'),
('LinkedIn', 'digital'),
('Referral - Friend', 'referral'),
('Referral - Client', 'referral'),
('Referral - Partner', 'referral'),
('Open House', 'traditional'),
('Print Advertisement', 'traditional'),
('Radio Advertisement', 'traditional'),
('Direct Mail', 'traditional'),
('Cold Call', 'traditional'),
('Walk-in', 'traditional')
ON CONFLICT (name) DO NOTHING;

-- Insert contact preferences
INSERT INTO contact_preferences (method, priority) VALUES 
('email', 1),
('phone', 2),
('sms', 3),
('whatsapp', 4)
ON CONFLICT (method) DO NOTHING;