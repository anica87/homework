# 🏠 Norwegian Property Lead Capture System - Database Design

## Overview
This document outlines a comprehensive, normalized database schema for the Norwegian Property Lead Capture System. The design follows database normalization principles (1NF, 2NF, 3NF) to ensure data integrity, reduce redundancy, and maintain consistency.

## Core Design Principles

### 1. **Normalization Standards**
- **First Normal Form (1NF)**: All tables have atomic values, no repeating groups
- **Second Normal Form (2NF)**: All non-key attributes depend on the entire primary key
- **Third Normal Form (3NF)**: No transitive dependencies between non-key attributes

### 2. **Data Integrity**
- Primary keys using UUIDs for better distribution and security
- Foreign key constraints to maintain referential integrity
- Check constraints for data validation
- Appropriate indexes for performance optimization

### 3. **Scalability & Performance**
- Efficient indexing strategy
- Proper data types for optimal storage
- Audit trails with created_at/updated_at timestamps
- Soft delete capabilities where appropriate

## Database Schema

### 1. **Geographic Entities**

#### `regions` Table
```sql
CREATE TABLE regions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE, -- e.g., 'NO-03' for Oslo
    country_code VARCHAR(2) DEFAULT 'NO',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### `cities` Table (Enhanced)
```sql
CREATE TABLE cities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    postal_code VARCHAR(10),
    region_id UUID NOT NULL REFERENCES regions(id),
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    population INTEGER DEFAULT 0,
    municipality_code VARCHAR(10), -- Norwegian municipality code
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_city_postal UNIQUE(name, postal_code)
);
```

### 2. **Property-Related Entities**

#### `property_types` Table
```sql
CREATE TABLE property_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE, -- e.g., 'Apartment', 'House', 'Commercial'
    description TEXT,
    category VARCHAR(50) NOT NULL, -- 'residential', 'commercial', 'industrial'
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### `price_ranges` Table
```sql
CREATE TABLE price_ranges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL, -- e.g., '1M - 2M NOK'
    min_price DECIMAL(15, 2), -- Minimum price in NOK
    max_price DECIMAL(15, 2), -- Maximum price in NOK
    currency VARCHAR(3) DEFAULT 'NOK',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 3. **User & Contact Management**

#### `contact_preferences` Table
```sql
CREATE TABLE contact_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    method VARCHAR(20) NOT NULL, -- 'email', 'phone', 'sms', 'whatsapp'
    priority INTEGER DEFAULT 1, -- 1 = highest priority
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### `leads` Table (Enhanced)
```sql
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    email_address VARCHAR(255) NOT NULL,
    comment TEXT,
    
    -- Enhanced lead information
    preferred_contact_method VARCHAR(20) DEFAULT 'email',
    best_call_time VARCHAR(50), -- e.g., 'morning', 'afternoon', 'evening'
    
    -- Property preferences
    property_type_id UUID REFERENCES property_types(id),
    price_range_id UUID REFERENCES price_ranges(id),
    min_bedrooms INTEGER,
    max_bedrooms INTEGER,
    preferred_move_date DATE,
    
    -- Lead management
    status VARCHAR(50) DEFAULT 'new' CHECK (status IN (
        'new', 'assigned', 'contacted', 'qualified', 
        'viewing_scheduled', 'offer_made', 'closed_won', 'closed_lost'
    )),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    source VARCHAR(100), -- 'website', 'referral', 'social_media', etc.
    
    -- Geographic preferences
    city_id UUID NOT NULL REFERENCES cities(id),
    
    -- Assignment
    assigned_broker_id UUID REFERENCES broker_offices(id),
    assigned_at TIMESTAMP WITH TIME ZONE,
    
    -- Lead scoring
    score INTEGER DEFAULT 0 CHECK (score >= 0 AND score <= 100),
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete
);
```

### 4. **Broker & Office Management**

#### `broker_companies` Table
```sql
CREATE TABLE broker_companies (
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
```

#### `broker_offices` Table (Enhanced)
```sql
CREATE TABLE broker_offices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Company relationship
    company_id UUID NOT NULL REFERENCES broker_companies(id),
    
    -- Contact information
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    address VARCHAR(500),
    website_url VARCHAR(255),
    
    -- Geographic data
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    city_id UUID NOT NULL REFERENCES cities(id),
    
    -- Business information
    license_number VARCHAR(100), -- Norwegian real estate license
    specialties TEXT[], -- Array of specialties: ['residential', 'commercial', 'luxury']
    service_radius_km INTEGER DEFAULT 25, -- Service radius in kilometers
    
    -- Performance metrics
    rating DECIMAL(3, 2) CHECK (rating >= 0 AND rating <= 5.0),
    total_reviews INTEGER DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
```

#### `individual_brokers` Table
```sql
CREATE TABLE individual_brokers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    
    -- Professional information
    license_number VARCHAR(100) UNIQUE, -- Individual broker license
    years_experience INTEGER,
    specializations TEXT[], -- Areas of expertise
    languages VARCHAR(255), -- Spoken languages
    
    -- Office relationship
    office_id UUID REFERENCES broker_offices(id),
    position VARCHAR(100), -- 'agent', 'senior_agent', 'manager', etc.
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 5. **Lead Management & Communication**

#### `lead_communications` Table
```sql
CREATE TABLE lead_communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES leads(id),
    broker_id UUID REFERENCES individual_brokers(id),
    office_id UUID REFERENCES broker_offices(id),
    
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
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### `lead_assignments` Table
```sql
CREATE TABLE lead_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES leads(id),
    from_office_id UUID REFERENCES broker_offices(id),
    to_office_id UUID NOT NULL REFERENCES broker_offices(id),
    assigned_by UUID REFERENCES individual_brokers(id),
    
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
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 6. **Analytics & Reporting**

#### `lead_sources` Table
```sql
CREATE TABLE lead_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE, -- 'Website Form', 'Google Ads', 'Facebook', etc.
    category VARCHAR(50), -- 'digital', 'referral', 'traditional'
    cost_per_lead DECIMAL(10, 2), -- Marketing cost per lead
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### `lead_activities` Table
```sql
CREATE TABLE lead_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES leads(id),
    activity_type VARCHAR(50) NOT NULL, -- 'created', 'assigned', 'contacted', 'updated'
    description TEXT,
    metadata JSONB, -- Flexible metadata storage
    performed_by UUID REFERENCES individual_brokers(id),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## Indexes for Performance

```sql
-- Geographic indexes
CREATE INDEX idx_cities_region_id ON cities(region_id);
CREATE INDEX idx_cities_name_trgm ON cities USING gin(name gin_trgm_ops);
CREATE INDEX idx_cities_location ON cities USING gist(ll_to_earth(latitude, longitude));

-- Lead management indexes
CREATE INDEX idx_leads_status_created ON leads(status, created_at DESC);
CREATE INDEX idx_leads_assigned_broker ON leads(assigned_broker_id) WHERE assigned_broker_id IS NOT NULL;
CREATE INDEX idx_leads_city_status ON leads(city_id, status);
CREATE INDEX idx_leads_priority_score ON leads(priority, score DESC);
CREATE INDEX idx_leads_source_date ON leads(source, created_at DESC);

-- Broker office indexes
CREATE INDEX idx_broker_offices_company_active ON broker_offices(company_id, is_active);
CREATE INDEX idx_broker_offices_city_specialties ON broker_offices(city_id, specialties);
CREATE INDEX idx_broker_offices_rating ON broker_offices(rating DESC) WHERE is_active = true;
CREATE INDEX idx_broker_offices_location ON broker_offices USING gist(ll_to_earth(latitude, longitude));

-- Communication indexes
CREATE INDEX idx_lead_communications_lead_date ON lead_communications(lead_id, created_at DESC);
CREATE INDEX idx_lead_communications_broker_date ON lead_communications(broker_id, created_at DESC);

-- Assignment indexes
CREATE INDEX idx_lead_assignments_lead_status ON lead_assignments(lead_id, status);
CREATE INDEX idx_lead_assignments_office_date ON lead_assignments(to_office_id, assigned_at DESC);

-- Activity indexes
CREATE INDEX idx_lead_activities_lead_date ON lead_activities(lead_id, created_at DESC);
CREATE INDEX idx_lead_activities_type_date ON lead_activities(activity_type, created_at DESC);
```

## Data Relationships Summary

### One-to-Many Relationships
- `regions` → `cities`
- `cities` → `leads`
- `cities` → `broker_offices`
- `broker_companies` → `broker_offices`
- `broker_offices` → `individual_brokers`
- `broker_offices` → `lead_assignments`
- `leads` → `lead_communications`
- `leads` → `lead_activities`

### Many-to-One Relationships
- `leads` → `property_types`
- `leads` → `price_ranges`
- `leads` → `broker_offices` (assigned broker)

### Lookup Tables
- `property_types`
- `price_ranges`
- `contact_preferences`
- `lead_sources`

## Data Integrity Constraints

### Foreign Key Constraints
```sql
-- Add foreign key constraints with proper cascade options
ALTER TABLE cities ADD CONSTRAINT fk_cities_region 
    FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE RESTRICT;

ALTER TABLE broker_offices ADD CONSTRAINT fk_broker_offices_city 
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE RESTRICT;

ALTER TABLE leads ADD CONSTRAINT fk_leads_city 
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE RESTRICT;

ALTER TABLE leads ADD CONSTRAINT fk_leads_assigned_broker 
    FOREIGN KEY (assigned_broker_id) REFERENCES broker_offices(id) ON DELETE SET NULL;
```

### Check Constraints
```sql
-- Lead data validation
ALTER TABLE leads ADD CONSTRAINT chk_leads_email 
    CHECK (email_address ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

ALTER TABLE leads ADD CONSTRAINT chk_leads_phone 
    CHECK (phone_number ~* '^\+?[1-9]\d{1,14}$');

ALTER TABLE leads ADD CONSTRAINT chk_leads_bedrooms 
    CHECK (min_bedrooms <= max_bedrooms);

-- Geographic data validation
ALTER TABLE cities ADD CONSTRAINT chk_cities_latitude 
    CHECK (latitude >= -90 AND latitude <= 90);

ALTER TABLE cities ADD CONSTRAINT chk_cities_longitude 
    CHECK (longitude >= -180 AND longitude <= 180);
```

## Normalization Benefits

### 1. **Data Integrity**
- Eliminated data redundancy
- Consistent data representation
- Referential integrity through foreign keys

### 2. **Scalability**
- Efficient storage utilization
- Optimized query performance through proper indexing
- Support for future feature additions

### 3. **Maintainability**
- Clear entity relationships
- Standardized naming conventions
- Comprehensive audit trails

### 4. **Flexibility**
- Support for multiple property types and price ranges
- Extensible communication tracking
- Configurable lead scoring and prioritization

## Usage Examples

### Query: Find all available brokers in a specific city
```sql
SELECT bo.name, bo.contact_email, bo.rating
FROM broker_offices bo
JOIN cities c ON bo.city_id = c.id
WHERE c.name = 'Oslo' 
  AND bo.is_active = true 
  AND bo.is_verified = true
ORDER BY bo.rating DESC, bo.created_at DESC;
```

### Query: Get lead communication history
```sql
SELECT lc.communication_type, lc.direction, lc.subject, lc.created_at,
       ib.first_name || ' ' || ib.last_name as broker_name
FROM lead_communications lc
LEFT JOIN individual_brokers ib ON lc.broker_id = ib.id
WHERE lc.lead_id = '123e4567-e89b-12d3-a456-426614174000'
ORDER BY lc.created_at DESC;
```

### Query: Lead assignment analytics
```sql
SELECT 
    bo.name as office_name,
    COUNT(la.id) as total_assignments,
    AVG(EXTRACT(EPOCH FROM (la.completed_at - la.assigned_at))/3600) as avg_completion_hours
FROM lead_assignments la
JOIN broker_offices bo ON la.to_office_id = bo.id
WHERE la.assigned_at >= CURRENT_DATE - INTERVAL '30 days'
  AND la.status = 'completed'
GROUP BY bo.id, bo.name
ORDER BY total_assignments DESC;
```

This comprehensive database design provides a solid foundation for the Norwegian Property Lead Capture System while maintaining normalization principles and ensuring scalability for future enhancements.