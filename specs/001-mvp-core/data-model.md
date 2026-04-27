# Data Model: travelguia MVP

**Date**: 2025-11-18
**Database**: PostgreSQL 16 + PostGIS 3.4
**ORM**: Prisma 5.x

## Entity Relationship Diagram (Text)

```
users (1) ────< (N) reviews
  │                    │
  │                    └──> (1) experiences
  │
  ├───< (N) comments ──> (1) experiences
  ├───< (N) favorites ─> (1) experiences
  ├───< (N) events (as organizer)
  └───< (N) visit_history ─> (1) experiences

locations (1) ────< (N) experiences
     │
     └───< (N) events

experiences (1) ────< (N) reviews
     │          ────< (N) comments
     │          ────< (N) favorites
     │          ────< (N) events
     └──> (1) category
```

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [postgis]
}

// ============================================================================
// Core Entities
// ============================================================================

model User {
  id                    String    @id @default(uuid())
  email                 String    @unique
  passwordHash          String    @map("password_hash")
  displayName           String?   @map("display_name")
  profilePhotoUrl       String?   @map("profile_photo_url")
  role                  UserRole  @default(USER)

  // Privacy settings
  privacyPublicProfile  Boolean   @default(false) @map("privacy_public_profile")
  privacyShareReviews   Boolean   @default(false) @map("privacy_share_reviews")

  // Timestamps
  createdAt             DateTime  @default(now()) @map("created_at")
  updatedAt             DateTime  @updatedAt @map("updated_at")

  // Relationships
  reviews               Review[]
  comments              Comment[]
  favorites             Favorite[]
  eventsOrganized       Event[]   @relation("EventOrganizer")
  visitHistory          VisitHistory[]

  @@map("users")
}

enum UserRole {
  USER
  ORGANIZER
  ADMIN
}

model Location {
  id                String                        @id @default(uuid())
  name              String
  coordinates       Unsupported("geography(Point, 4326)")  // PostGIS geography type
  region            String?
  country           String
  accessibilityNotes String?                      @map("accessibility_notes")

  // Relationships
  experiences       Experience[]
  events            Event[]

  @@map("locations")
}

model Category {
  id          String   @id @default(uuid())
  name        String   @unique  // e.g., "Hiking", "Wildlife", "Water Sports"
  description String?

  // Relationships
  experiences Experience[]

  @@map("categories")
}

model Experience {
  id                  String                        @id @default(uuid())
  locationId          String                        @map("location_id")
  categoryId          String                        @map("category_id")

  name                String
  description         String
  difficultyLevel     DifficultyLevel               @map("difficulty_level")
  estimatedDuration   Int?                          @map("estimated_duration")  // minutes
  seasonality         String[]                      // Array of month numbers ["1", "2", "12"]
  sustainabilityData  Json?                         @map("sustainability_data")  // JSONB for flexible metadata
  photos              String[]                      // Array of image URLs
  coordinates         Unsupported("geography(Point, 4326)")  // May differ from location for precise access point

  // Timestamps
  createdAt           DateTime                      @default(now()) @map("created_at")
  updated At          DateTime                      @updatedAt @map("updated_at")

  // Relationships
  location            Location                      @relation(fields: [locationId], references: [id], onDelete: Cascade)
  category            Category                      @relation(fields: [categoryId], references: [id])
  reviews             Review[]
  comments            Comment[]
  favorites           Favorite[]
  events              Event[]
  visitHistory        VisitHistory[]

  @@index([locationId])
  @@index([categoryId])
  @@index([difficultyLevel])
  @@map("experiences")
}

enum DifficultyLevel {
  EASY
  MODERATE
  CHALLENGING
  EXPERT
}

// ============================================================================
// User-Generated Content
// ============================================================================

model Review {
  id             String   @id @default(uuid())
  experienceId   String   @map("experience_id")
  userId         String   @map("user_id")

  rating         Int      // 1-5 stars
  reviewText     String?  @map("review_text")  // Max 500 chars (validated in app logic)

  // Lifecycle tracking
  createdAt      DateTime @default(now()) @map("created_at")
  editedAt       DateTime? @map("edited_at")  // Tracks last edit within 24hr window
  deletedAt      DateTime? @map("deleted_at")  // Soft delete

  // Relationships
  experience     Experience @relation(fields: [experienceId], references: [id], onDelete: Cascade)
  user           User       @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([experienceId, userId, createdAt])  // Allow multiple reviews over time, prevent spam
  @@index([experienceId])
  @@index([userId])
  @@map("reviews")
}

model Comment {
  id             String   @id @default(uuid())
  experienceId   String   @map("experience_id")
  userId         String   @map("user_id")

  commentText    String   @map("comment_text")  // Max 280 chars (validated in app logic)

  createdAt      DateTime @default(now()) @map("created_at")

  // Relationships
  experience     Experience @relation(fields: [experienceId], references: [id], onDelete: Cascade)
  user           User       @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([experienceId])
  @@index([userId])
  @@map("comments")
}

// ============================================================================
// Events & Calendar
// ============================================================================

model Event {
  id             String   @id @default(uuid())
  organizerId    String   @map("organizer_id")

  // Event can link to Experience OR Location (mutually exclusive per clarifications)
  experienceId   String?  @map("experience_id")
  locationId     String?  @map("location_id")

  title          String
  description    String
  eventDate      DateTime @map("event_date")
  duration       Int?     // minutes

  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  // Relationships
  organizer      User     @relation("EventOrganizer", fields: [organizerId], references: [id], onDelete: Cascade)
  experience     Experience? @relation(fields: [experienceId], references: [id], onDelete: Cascade)
  location       Location?   @relation(fields: [locationId], references: [id], onDelete: Cascade)

  @@index([eventDate])
  @@index([organizerId])
  @@index([experienceId])
  @@index([locationId])
  @@map("events")
}

// ============================================================================
// User Interactions
// ============================================================================

model Favorite {
  id             String   @id @default(uuid())
  userId         String   @map("user_id")
  experienceId   String   @map("experience_id")

  createdAt      DateTime @default(now()) @map("created_at")

  // Relationships
  user           User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  experience     Experience @relation(fields: [experienceId], references: [id], onDelete: Cascade)

  @@unique([userId, experienceId])  // User can favorite experience only once
  @@index([userId])
  @@map("favorites")
}

model VisitHistory {
  id             String   @id @default(uuid())
  userId         String   @map("user_id")
  experienceId   String   @map("experience_id")

  visitedAt      DateTime @map("visited_at")
  consentGiven   Boolean  @map("consent_given")  // Explicit consent per FR-028
  visibility     VisitVisibility @default(PRIVATE)

  // Relationships
  user           User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  experience     Experience @relation(fields: [experienceId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([experienceId])
  @@map("visit_history")
}

enum VisitVisibility {
  PRIVATE
  PUBLIC
}
```

## Indexes & Performance

### Geospatial Indexes

```sql
-- PostGIS spatial index on locations
CREATE INDEX idx_locations_coordinates ON locations USING GIST (coordinates);

-- PostGIS spatial index on experiences
CREATE INDEX idx_experiences_coordinates ON experiences USING GIST (coordinates);
```

### Full-Text Search Indexes

```sql
-- Full-text search on experience name and description (for relevance ranking)
CREATE INDEX idx_experiences_search ON experiences USING GIN (to_tsvector('spanish', name || ' ' || description));
```

### Composite Indexes

```sql
-- Optimize experience search queries (category + difficulty + location proximity)
CREATE INDEX idx_experiences_category_difficulty ON experiences (category_id, difficulty_level);

-- Optimize event calendar queries (date range + location)
CREATE INDEX idx_events_date_location ON events (event_date, location_id) WHERE location_id IS NOT NULL;
CREATE INDEX idx_events_date_experience ON events (event_date, experience_id) WHERE experience_id IS NOT NULL;
```

## Validation Rules

### Application-Level Validation (Prisma Middleware / Joi)

```typescript
// Review validation
- rating: 1-5 (integer)
- reviewText: max 500 characters
- editedAt: can be updated only if (now() - createdAt) < 24 hours (FR-019a)

// Comment validation
- commentText: max 280 characters

// Event validation
- CHECK constraint: (experienceId IS NOT NULL) XOR (locationId IS NOT NULL)
- organizerId: user.role MUST be ORGANIZER or ADMIN (FR-023a)

// VisitHistory validation
- consentGiven: MUST be true before insertion (FR-028)
```

## Data Migration Strategy

### Initial Seed Data

```sql
-- Sample categories
INSERT INTO categories (id, name, description) VALUES
  ('cat-001', 'Hiking', 'Mountain and trail hiking experiences'),
  ('cat-002', 'Wildlife', 'Animal observation and nature watching'),
  ('cat-003', 'Water Sports', 'Kayaking, rafting, snorkeling'),
  ('cat-004', 'Climbing', 'Rock climbing and mountaineering');

-- Sample admin user (password: 'changeme', hashed with bcrypt)
INSERT INTO users (id, email, password_hash, display_name, role) VALUES
  ('admin-001', 'admin@travelguia.example', '$2b$10$...', 'Admin User', 'ADMIN');
```

### Migration Workflow

1. **Local development**: `npx prisma migrate dev --name init`
2. **Generate client**: `npx prisma generate` (auto-runs after migrate)
3. **Seed database**: `npm run seed` (runs `prisma/seed.ts`)
4. **Production deploy**: `npx prisma migrate deploy` (in Dockerfile entrypoint)

## Security Considerations

### PII Protection

- **`users.email`**: Encrypt at rest using PostgreSQL pgcrypto extension or application-level AES-256
- **`users.passwordHash`**: Bcrypt with 10 rounds (never stored plaintext)
- **Row-level security**: Enable RLS on `users` table, users can only SELECT own row

### Audit Logging

- Track sensitive mutations via Prisma middleware:
  - `User.create` (registration)
  - `User.update` (profile changes, password reset)
  - `Review.create`, `Review.update`, `Review.delete`
  - `Event.create` (organizer actions)

### Data Retention

- Soft deletes: `Review.deletedAt`, `User.deletedAt` (preserve referential integrity)
- Hard deletes on user request (GDPR compliance): CASCADE deletes via foreign keys
- VisitHistory purge: Users can delete via FR-029 (`DELETE FROM visit_history WHERE user_id = ?`)

## Assumptions

1. **Geography columns**: Prisma `Unsupported` type requires raw SQL for queries; wrap in helper functions
2. **JSONB flexibility**: `sustainabilityData` schema undefined; frontend validates structure
3. **Soft delete pattern**: `deletedAt` columns exclude from queries via `where: { deletedAt: null }` filter
4. **UUID primary keys**: Better than auto-increment for distributed systems, URL obfuscation
5. **Cascade deletes**: Delete user → cascade delete reviews, comments, favorites (preserve data integrity)
