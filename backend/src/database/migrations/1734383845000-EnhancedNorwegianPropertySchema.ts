import { MigrationInterface, QueryRunner } from "typeorm";

export class EnhancedNorwegianPropertySchema1734383845000 implements MigrationInterface {
    name = 'EnhancedNorwegianPropertySchema1734383845000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create extensions
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);

        // Create regions table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "regions" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(100) NOT NULL,
                "code" character varying(10) NOT NULL,
                "country_code" character varying(2) NOT NULL DEFAULT 'NO',
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_regions" PRIMARY KEY ("id"),
                CONSTRAINT "UQ_regions_name" UNIQUE ("name"),
                CONSTRAINT "UQ_regions_code" UNIQUE ("code")
            )
        `);

        // Create property_types table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "property_types" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(100) NOT NULL,
                "description" text,
                "category" character varying(50) NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_property_types" PRIMARY KEY ("id"),
                CONSTRAINT "UQ_property_types_name" UNIQUE ("name"),
                CONSTRAINT "CHK_property_types_category" CHECK (category IN ('residential', 'commercial', 'industrial'))
            )
        `);

        // Create price_ranges table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "price_ranges" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(100) NOT NULL,
                "min_price" decimal(15,2),
                "max_price" decimal(15,2),
                "currency" character varying(3) NOT NULL DEFAULT 'NOK',
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_price_ranges" PRIMARY KEY ("id"),
                CONSTRAINT "CHK_price_ranges_valid" CHECK (min_price <= max_price OR (min_price IS NULL OR max_price IS NULL))
            )
        `);

        // Create lead_sources table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "lead_sources" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(100) NOT NULL,
                "category" character varying(50),
                "cost_per_lead" decimal(10,2),
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_lead_sources" PRIMARY KEY ("id"),
                CONSTRAINT "UQ_lead_sources_name" UNIQUE ("name")
            )
        `);

        // Create broker_companies table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "broker_companies" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(255) NOT NULL,
                "registration_number" character varying(50),
                "website_url" character varying(255),
                "logo_url" character varying(500),
                "description" text,
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_broker_companies" PRIMARY KEY ("id"),
                CONSTRAINT "UQ_broker_companies_name" UNIQUE ("name")
            )
        `);

        // Add region_id to cities table if it doesn't exist
        await queryRunner.query(`
            ALTER TABLE "cities" 
            ADD COLUMN IF NOT EXISTS "region_id" uuid,
            ADD COLUMN IF NOT EXISTS "municipality_code" character varying(10),
            ADD COLUMN IF NOT EXISTS "is_active" boolean DEFAULT true
        `);

        // Update cities table constraints
        await queryRunner.query(`
            ALTER TABLE "cities" 
            DROP CONSTRAINT IF EXISTS "UQ_cities_name",
            ADD CONSTRAINT "UQ_cities_name_postal" UNIQUE ("name", "postal_code")
        `);

        // Add foreign key constraint for cities -> regions
        await queryRunner.query(`
            ALTER TABLE "cities" 
            ADD CONSTRAINT "FK_cities_region" 
            FOREIGN KEY ("region_id") REFERENCES "regions"("id") ON DELETE RESTRICT
        `);

        // Enhance broker_offices table
        await queryRunner.query(`
            ALTER TABLE "broker_offices" 
            ADD COLUMN IF NOT EXISTS "company_id" uuid,
            ADD COLUMN IF NOT EXISTS "license_number" character varying(100),
            ADD COLUMN IF NOT EXISTS "specialties" text[],
            ADD COLUMN IF NOT EXISTS "service_radius_km" integer DEFAULT 25,
            ADD COLUMN IF NOT EXISTS "rating" decimal(3,2) DEFAULT 0.0,
            ADD COLUMN IF NOT EXISTS "total_reviews" integer DEFAULT 0,
            ADD COLUMN IF NOT EXISTS "is_verified" boolean DEFAULT false,
            ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE
        `);

        // Add foreign key constraint for broker_offices -> broker_companies
        await queryRunner.query(`
            ALTER TABLE "broker_offices" 
            ADD CONSTRAINT "FK_broker_offices_company" 
            FOREIGN KEY ("company_id") REFERENCES "broker_companies"("id") ON DELETE RESTRICT
        `);

        // Create individual_brokers table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "individual_brokers" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "first_name" character varying(100) NOT NULL,
                "last_name" character varying(100) NOT NULL,
                "email" character varying(255) NOT NULL,
                "phone" character varying(20),
                "license_number" character varying(100),
                "years_experience" integer,
                "specializations" text[],
                "languages" character varying(255),
                "office_id" uuid,
                "position" character varying(100),
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_individual_brokers" PRIMARY KEY ("id"),
                CONSTRAINT "UQ_individual_brokers_email" UNIQUE ("email"),
                CONSTRAINT "UQ_individual_brokers_license" UNIQUE ("license_number"),
                CONSTRAINT "FK_individual_brokers_office" FOREIGN KEY ("office_id") REFERENCES "broker_offices"("id") ON DELETE SET NULL,
                CONSTRAINT "CHK_individual_brokers_years_experience" CHECK (years_experience >= 0),
                CONSTRAINT "CHK_individual_brokers_email" CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
            )
        `);

        // Enhance leads table
        await queryRunner.query(`
            ALTER TABLE "leads" 
            ADD COLUMN IF NOT EXISTS "preferred_contact_method" character varying(20) DEFAULT 'email',
            ADD COLUMN IF NOT EXISTS "best_call_time" character varying(50),
            ADD COLUMN IF NOT EXISTS "property_type_id" uuid,
            ADD COLUMN IF NOT EXISTS "price_range_id" uuid,
            ADD COLUMN IF NOT EXISTS "min_bedrooms" integer,
            ADD COLUMN IF NOT EXISTS "max_bedrooms" integer,
            ADD COLUMN IF NOT EXISTS "preferred_move_date" date,
            ADD COLUMN IF NOT EXISTS "priority" character varying(20) DEFAULT 'medium',
            ADD COLUMN IF NOT EXISTS "source" character varying(100),
            ADD COLUMN IF NOT EXISTS "assigned_at" TIMESTAMP WITH TIME ZONE,
            ADD COLUMN IF NOT EXISTS "score" integer DEFAULT 0,
            ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE
        `);

        // Add check constraints for leads
        await queryRunner.query(`
            ALTER TABLE "leads" 
            ADD CONSTRAINT IF NOT EXISTS "CHK_leads_preferred_contact_method" 
            CHECK (preferred_contact_method IN ('email', 'phone', 'sms', 'whatsapp')),
            ADD CONSTRAINT IF NOT EXISTS "CHK_leads_priority" 
            CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
            ADD CONSTRAINT IF NOT EXISTS "CHK_leads_score" 
            CHECK (score >= 0 AND score <= 100),
            ADD CONSTRAINT IF NOT EXISTS "CHK_leads_bedrooms" 
            CHECK (min_bedrooms <= max_bedrooms OR (min_bedrooms IS NULL OR max_bedrooms IS NULL)),
            ADD CONSTRAINT IF NOT EXISTS "CHK_leads_min_bedrooms" 
            CHECK (min_bedrooms >= 0),
            ADD CONSTRAINT IF NOT EXISTS "CHK_leads_max_bedrooms" 
            CHECK (max_bedrooms >= 0)
        `);

        // Add foreign key constraints for leads
        await queryRunner.query(`
            ALTER TABLE "leads" 
            ADD CONSTRAINT "FK_leads_property_type" 
            FOREIGN KEY ("property_type_id") REFERENCES "property_types"("id") ON DELETE SET NULL,
            ADD CONSTRAINT "FK_leads_price_range" 
            FOREIGN KEY ("price_range_id") REFERENCES "price_ranges"("id") ON DELETE SET NULL
        `);

        // Create lead_communications table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "lead_communications" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "lead_id" uuid NOT NULL,
                "broker_id" uuid,
                "office_id" uuid,
                "communication_type" character varying(20) NOT NULL,
                "direction" character varying(10) NOT NULL,
                "subject" character varying(255),
                "content" text,
                "outcome" character varying(100),
                "scheduled_at" TIMESTAMP WITH TIME ZONE,
                "completed_at" TIMESTAMP WITH TIME ZONE,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_lead_communications" PRIMARY KEY ("id"),
                CONSTRAINT "FK_lead_communications_lead" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_lead_communications_broker" FOREIGN KEY ("broker_id") REFERENCES "individual_brokers"("id") ON DELETE SET NULL,
                CONSTRAINT "FK_lead_communications_office" FOREIGN KEY ("office_id") REFERENCES "broker_offices"("id") ON DELETE SET NULL,
                CONSTRAINT "CHK_lead_communications_type" CHECK (communication_type IN ('email', 'phone_call', 'sms', 'meeting', 'viewing', 'other')),
                CONSTRAINT "CHK_lead_communications_direction" CHECK (direction IN ('inbound', 'outbound'))
            )
        `);

        // Create lead_assignments table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "lead_assignments" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "lead_id" uuid NOT NULL,
                "from_office_id" uuid,
                "to_office_id" uuid NOT NULL,
                "assigned_by" uuid,
                "assignment_reason" text,
                "assignment_type" character varying(20) DEFAULT 'manual',
                "status" character varying(20) DEFAULT 'active',
                "assigned_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                "completed_at" TIMESTAMP WITH TIME ZONE,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_lead_assignments" PRIMARY KEY ("id"),
                CONSTRAINT "FK_lead_assignments_lead" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_lead_assignments_from_office" FOREIGN KEY ("from_office_id") REFERENCES "broker_offices"("id") ON DELETE SET NULL,
                CONSTRAINT "FK_lead_assignments_to_office" FOREIGN KEY ("to_office_id") REFERENCES "broker_offices"("id") ON DELETE RESTRICT,
                CONSTRAINT "FK_lead_assignments_assigned_by" FOREIGN KEY ("assigned_by") REFERENCES "individual_brokers"("id") ON DELETE SET NULL,
                CONSTRAINT "CHK_lead_assignments_type" CHECK (assignment_type IN ('manual', 'automatic', 'geographic', 'specialty')),
                CONSTRAINT "CHK_lead_assignments_status" CHECK (status IN ('active', 'transferred', 'completed', 'cancelled'))
            )
        `);

        // Create lead_activities table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "lead_activities" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "lead_id" uuid NOT NULL,
                "activity_type" character varying(50) NOT NULL,
                "description" text,
                "metadata" jsonb,
                "performed_by" uuid,
                "ip_address" inet,
                "user_agent" text,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_lead_activities" PRIMARY KEY ("id"),
                CONSTRAINT "FK_lead_activities_lead" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_lead_activities_performed_by" FOREIGN KEY ("performed_by") REFERENCES "individual_brokers"("id") ON DELETE SET NULL
            )
        `);

        // Create comprehensive indexes
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_regions_code" ON "regions" ("code")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_cities_region_id" ON "cities" ("region_id")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_cities_name_trgm" ON "cities" USING gin ("name" gin_trgm_ops)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_cities_postal_code" ON "cities" ("postal_code")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_cities_active" ON "cities" ("is_active") WHERE "is_active" = true`);
        
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_broker_offices_company_active" ON "broker_offices" ("company_id", "is_active")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_broker_offices_city_id" ON "broker_offices" ("city_id")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_broker_offices_active" ON "broker_offices" ("is_active") WHERE "is_active" = true`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_broker_offices_verified" ON "broker_offices" ("is_verified") WHERE "is_verified" = true`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_broker_offices_rating" ON "broker_offices" ("rating" DESC) WHERE "is_active" = true`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_broker_offices_specialties" ON "broker_offices" USING gin ("specialties")`);
        
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_individual_brokers_office_id" ON "individual_brokers" ("office_id")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_individual_brokers_email" ON "individual_brokers" ("email")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_individual_brokers_license" ON "individual_brokers" ("license_number")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_individual_brokers_active" ON "individual_brokers" ("is_active") WHERE "is_active" = true`);
        
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_status_created" ON "leads" ("status", "created_at" DESC)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_assigned_broker" ON "leads" ("assigned_broker_id") WHERE "assigned_broker_id" IS NOT NULL`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_city_status" ON "leads" ("city_id", "status")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_priority_score" ON "leads" ("priority", "score" DESC)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_source_date" ON "leads" ("source", "created_at" DESC)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_email" ON "leads" ("email_address")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_phone" ON "leads" ("phone_number")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_property_type" ON "leads" ("property_type_id")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_price_range" ON "leads" ("price_range_id")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_leads_active" ON "leads" ("deleted_at") WHERE "deleted_at" IS NULL`);
        
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_communications_lead_date" ON "lead_communications" ("lead_id", "created_at" DESC)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_communications_broker_date" ON "lead_communications" ("broker_id", "created_at" DESC) WHERE "broker_id" IS NOT NULL`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_communications_office_date" ON "lead_communications" ("office_id", "created_at" DESC) WHERE "office_id" IS NOT NULL`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_communications_type" ON "lead_communications" ("communication_type")`);
        
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_assignments_lead_status" ON "lead_assignments" ("lead_id", "status")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_assignments_office_date" ON "lead_assignments" ("to_office_id", "assigned_at" DESC)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_assignments_active" ON "lead_assignments" ("status") WHERE "status" = 'active'`);
        
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_activities_lead_date" ON "lead_activities" ("lead_id", "created_at" DESC)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_activities_type_date" ON "lead_activities" ("activity_type", "created_at" DESC)`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_activities_performer" ON "lead_activities" ("performed_by") WHERE "performed_by" IS NOT NULL`);
        
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_property_types_category" ON "property_types" ("category")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_property_types_active" ON "property_types" ("is_active") WHERE "is_active" = true`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_price_ranges_active" ON "price_ranges" ("is_active") WHERE "is_active" = true`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_sources_category" ON "lead_sources" ("category")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_lead_sources_active" ON "lead_sources" ("is_active") WHERE "is_active" = true`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop indexes
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_regions_code"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_cities_region_id"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_cities_name_trgm"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_cities_postal_code"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_cities_active"`);
        
        // Drop new tables
        await queryRunner.query(`DROP TABLE IF EXISTS "lead_activities"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "lead_assignments"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "lead_communications"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "individual_brokers"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "lead_sources"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "price_ranges"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "property_types"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "broker_companies"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "regions"`);
        
        // Remove enhanced columns from existing tables
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "preferred_contact_method"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "best_call_time"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "property_type_id"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "price_range_id"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "min_bedrooms"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "max_bedrooms"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "preferred_move_date"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "priority"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "source"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "assigned_at"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "score"`);
        await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN IF EXISTS "deleted_at"`);
        
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "company_id"`);
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "license_number"`);
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "specialties"`);
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "service_radius_km"`);
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "rating"`);
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "total_reviews"`);
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "is_verified"`);
        await queryRunner.query(`ALTER TABLE "broker_offices" DROP COLUMN IF EXISTS "deleted_at"`);
        
        await queryRunner.query(`ALTER TABLE "cities" DROP COLUMN IF EXISTS "region_id"`);
        await queryRunner.query(`ALTER TABLE "cities" DROP COLUMN IF EXISTS "municipality_code"`);
        await queryRunner.query(`ALTER TABLE "cities" DROP COLUMN IF EXISTS "is_active"`);
    }
}