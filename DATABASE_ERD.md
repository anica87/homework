# 📊 Entity Relationship Diagram (ERD)

## Norwegian Property Lead Capture System - Database Schema

```
                                    ┌─────────────────┐
                                    │    regions      │
                                    ├─────────────────┤
                                    │ id (PK)         │
                                    │ name            │
                                    │ code            │
                                    │ country_code    │
                                    │ created_at      │
                                    │ updated_at      │
                                    └─────────┬───────┘
                                              │
                                              │ 1:N
                                              │
                     ┌────────────────────────▼────────────────────────┐
                     │                   cities                        │
                     ├─────────────────────────────────────────────────┤
                     │ id (PK)                                         │
                     │ name                                            │
                     │ postal_code                                     │
                     │ region_id (FK) → regions.id                    │
                     │ latitude                                        │
                     │ longitude                                       │
                     │ population                                      │
                     │ municipality_code                               │
                     │ is_active                                       │
                     │ created_at                                      │
                     │ updated_at                                      │
                     └─────────┬───────────────────────────┬───────────┘
                               │                           │
                               │ 1:N                       │ 1:N
                               │                           │
    ┌──────────────────────────▼──────────┐               │
    │        broker_companies             │               │
    ├─────────────────────────────────────┤               │
    │ id (PK)                             │               │
    │ name                                │               │
    │ registration_number                 │               │
    │ website_url                         │               │
    │ logo_url                            │               │
    │ description                         │               │
    │ is_active                           │               │
    │ created_at                          │               │
    │ updated_at                          │               │
    └─────────┬───────────────────────────┘               │
              │                                           │
              │ 1:N                                       │
              │                                           │
┌─────────────▼─────────────────────┐                     │
│        broker_offices             │                     │
├───────────────────────────────────┤                     │
│ id (PK)                           │                     │
│ name                              │                     │
│ description                       │                     │
│ company_id (FK) → companies.id    │◄────────────────────┘
│ contact_email                     │
│ contact_phone                     │
│ address                           │
│ website_url                       │
│ latitude                          │
│ longitude                         │
│ city_id (FK) → cities.id          │
│ license_number                    │
│ specialties                       │
│ service_radius_km                 │
│ rating                            │
│ total_reviews                     │
│ is_active                         │
│ is_verified                       │
│ created_at                        │
│ updated_at                        │
│ deleted_at                        │
└─────────┬─────────────────────────┘
          │
          │ 1:N
          │
┌─────────▼─────────────────────┐
│    individual_brokers         │
├───────────────────────────────┤
│ id (PK)                       │
│ first_name                    │
│ last_name                     │
│ email                         │
│ phone                         │
│ license_number                │
│ years_experience              │
│ specializations               │
│ languages                     │
│ office_id (FK) → offices.id   │
│ position                      │
│ is_active                     │
│ created_at                    │
│ updated_at                    │
└─────────┬─────────────────────┘
          │
          │ 1:N
          │
          │     ┌─────────────────┐
          │     │ property_types  │
          │     ├─────────────────┤
          │     │ id (PK)         │
          │     │ name            │
          │     │ description     │
          │     │ category        │
          │     │ is_active       │
          │     │ created_at      │
          │     │ updated_at      │
          │     └─────────┬───────┘
          │               │
          │               │ 1:N
          │               │
          │         ┌─────▼───────┐
          │         │ price_ranges│
          │         ├─────────────┤
          │         │ id (PK)     │
          │         │ name        │
          │         │ min_price   │
          │         │ max_price   │
          │         │ currency    │
          │         │ is_active   │
          │         │ created_at  │
          │         │ updated_at  │
          │         └─────┬───────┘
          │               │
          │               │ 1:N
          │               │
          │      ┌────────▼────────────────────────────────────┐
          │      │                  leads                      │
          │      ├─────────────────────────────────────────────┤
          │      │ id (PK)                                     │
          │      │ full_name                                   │
          │      │ phone_number                                │
          │      │ email_address                               │
          │      │ comment                                     │
          │      │ preferred_contact_method                    │
          │      │ best_call_time                              │
          │      │ property_type_id (FK) → property_types.id   │
          │      │ price_range_id (FK) → price_ranges.id       │
          │      │ min_bedrooms                                │
          │      │ max_bedrooms                                │
          │      │ preferred_move_date                         │
          │      │ status                                      │
          │      │ priority                                    │
          │      │ source                                      │
          │      │ city_id (FK) → cities.id                   │
          │      │ assigned_broker_id (FK) → broker_offices.id │
          │      │ assigned_at                                 │
          │      │ score                                       │
          │      │ created_at                                  │
          │      │ updated_at                                  │
          │      │ deleted_at                                  │
          │      └─────────┬───────────────┬───────────────────┘
          │                │               │
          │                │ 1:N           │ 1:N
          │                │               │
          │  ┌─────────────▼──────────┐    │
          │  │ lead_communications    │    │
          │  ├────────────────────────┤    │
          │  │ id (PK)                │    │
          │  │ lead_id (FK)           │    │
          │  │ broker_id (FK)         │◄───┘
          │  │ office_id (FK)         │
          │  │ communication_type     │
          │  │ direction              │
          │  │ subject                │
          │  │ content                │
          │  │ outcome                │
          │  │ scheduled_at           │
          │  │ completed_at           │
          │  │ created_at             │
          │  │ updated_at             │
          │  └────────────────────────┘
          │
          │  ┌────────────────────────┐
          │  │  lead_assignments      │
          │  ├────────────────────────┤
          │  │ id (PK)                │
          │  │ lead_id (FK)           │
          │  │ from_office_id (FK)    │
          │  │ to_office_id (FK)      │
          │  │ assigned_by (FK)       │◄───┘
          │  │ assignment_reason      │
          │  │ assignment_type        │
          │  │ status                 │
          │  │ assigned_at            │
          │  │ completed_at           │
          │  │ created_at             │
          │  │ updated_at             │
          │  └────────────────────────┘
          │
          │  ┌────────────────────────┐
          │  │   lead_activities      │
          │  ├────────────────────────┤
          │  │ id (PK)                │
          │  │ lead_id (FK)           │
          │  │ activity_type          │
          │  │ description            │
          │  │ metadata               │
          │  │ performed_by (FK)      │◄───┘
          │  │ ip_address             │
          │  │ user_agent             │
          │  │ created_at             │
          │  └────────────────────────┘
          │
          └─┐
            │
            │  ┌────────────────────────┐
            │  │   lead_sources         │
            │  ├────────────────────────┤
            │  │ id (PK)                │
            │  │ name                   │
            │  │ category               │
            │  │ cost_per_lead          │
            │  │ is_active              │
            │  │ created_at             │
            │  │ updated_at             │
            │  └────────────────────────┘
            │
            └─┐
              │
              │  ┌────────────────────────┐
              │  │ contact_preferences    │
              │  ├────────────────────────┤
              │  │ id (PK)                │
              │  │ method                 │
              │  │ priority               │
              │  │ is_active              │
              │  │ created_at             │
              │  └────────────────────────┘

```

## Relationship Types Legend

- **1:N** = One-to-Many relationship
- **N:1** = Many-to-One relationship
- **(PK)** = Primary Key
- **(FK)** = Foreign Key
- **→** = References

## Key Relationships

### Core Geographic Hierarchy
```
regions (1) → (N) cities (1) → (N) broker_offices
                    ↓
                   (N) leads
```

### Business Entity Hierarchy
```
broker_companies (1) → (N) broker_offices (1) → (N) individual_brokers
                                    ↓
                                   (N) leads (assigned)
```

### Lead Management Flow
```
leads (1) → (N) lead_communications
      (1) → (N) lead_assignments  
      (1) → (N) lead_activities
```

### Property Preferences
```
property_types (1) → (N) leads
price_ranges (1) → (N) leads
```

## Normalization Analysis

### First Normal Form (1NF) ✅
- All table cells contain atomic values
- No repeating groups in any table
- Each column contains values of a single type

### Second Normal Form (2NF) ✅
- All tables are in 1NF
- All non-key attributes are fully functionally dependent on the primary key
- No partial dependencies exist

### Third Normal Form (3NF) ✅
- All tables are in 2NF
- No transitive dependencies between non-key attributes
- Each non-key attribute depends only on the primary key

### Benefits of This Design

1. **Data Integrity**: Foreign key constraints prevent orphaned records
2. **Flexibility**: Easy to add new property types, regions, or communication methods
3. **Scalability**: Normalized structure supports growth without major redesign
4. **Performance**: Strategic indexing on frequently queried columns
5. **Maintainability**: Clear separation of concerns and standardized patterns