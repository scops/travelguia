# Implementation Tasks: travelguia MVP

**Feature**: `001-mvp-core`
**Created**: 2025-11-18
**Status**: Ready for Implementation
**Estimated Duration**: 4 sprints (~6-8 weeks)

---

## 1) Overview

Work is organized into **4 sprints** of approximately 1.5-2 weeks each, with tasks sized to fit within 0.5-2 days of focused development. Sprint 1 establishes foundational infrastructure (Docker, database, authentication) to unblock all feature work. Sprint 2 delivers core discovery features (search, browse, map exploration) enabling users to find experiences. Sprint 3 adds community engagement (reviews, comments, events calendar) and completes the MVP feature set. Sprint 4 focuses on security hardening, performance optimization, testing coverage, and production readiness.

Tasks follow a strict dependency order: infrastructure → authentication → data models → public endpoints → authenticated features → admin features → testing → deployment. Security and privacy requirements (PII sanitization, rate limiting, location rounding, secrets management) are integrated throughout sprints rather than deferred, per constitution Security by Design principle.

---

## 2) Sprints

### Sprint 1: Foundations & Authentication
**Goal**: Establish Docker development environment, PostgreSQL+PostGIS database, Prisma schema, and secure JWT-based authentication with role-based access control.

### Sprint 2: Discovery & Exploration
**Goal**: Implement public browsing features (search, filters, map view, experience details) enabling anonymous users to discover nature experiences without authentication.

### Sprint 3: Community & Events
**Goal**: Build authenticated user features (reviews, comments, favorites, visit history) and event calendar with organizer role approval workflow.

### Sprint 4: Hardening & Production Readiness
**Goal**: Complete security hardening (rate limiting, PII sanitization), E2E testing, observability (logging, monitoring), performance optimization, and production deployment preparation.

---

## 3) Task List

### Sprint 1: Foundations & Authentication

---

#### **T001**: Docker Compose Development Environment
- **Category**: DevOps/Infra
- **Sprint**: 1
- **Description**: Set up Docker Compose with backend (Node.js), frontend (React+Vite), PostgreSQL+PostGIS, and MailHog for local development. Configure hot reload for both backend and frontend. Create `.env.example` files with placeholder secrets.
- **Dependencies**: None (starter task)
- **Acceptance Criteria**:
  - `docker compose up` starts all 4 services (backend, frontend, db, mailhog)
  - Backend accessible at `http://localhost:3000`, frontend at `http://localhost:5173`
  - PostgreSQL bound to `127.0.0.1:5432` (not `0.0.0.0`) per security requirements
  - Environment variables loaded from `.env` files (never committed to git)
  - Hot reload works: editing `backend/src/*.ts` restarts API, editing `frontend/src/*.tsx` refreshes browser

---

#### **T002**: Prisma Schema & Database Migrations
- **Category**: Data/DB
- **Sprint**: 1
- **Description**: Implement Prisma schema from data-model.md including all 9 models (User, Location, Category, Experience, Review, Comment, Event, Favorite, VisitHistory) with PostGIS geography columns, enums (UserRole, DifficultyLevel, VisitVisibility), relationships, and indexes. Run initial migration to create tables.
- **Dependencies**: T001 (Docker environment running)
- **Acceptance Criteria**:
  - `npx prisma migrate dev --name init` creates all tables in PostgreSQL
  - PostGIS extension enabled, geography columns created with SRID 4326
  - Geospatial indexes (GIST) created on `locations.coordinates` and `experiences.coordinates`
  - Full-text search index on `experiences.name || description` (Spanish language)
  - Seed script creates 4 categories (Hiking, Wildlife, Water Sports, Climbing) and admin user

---

#### **T003**: Backend API Foundation
- **Category**: Backend
- **Sprint**: 1
- **Description**: Initialize Express.js backend with TypeScript, helmet security headers, CORS middleware (whitelist frontend origin), Winston structured JSON logging with correlation IDs, health check endpoint, and error handling middleware with fail-safe defaults (deny access on errors).
- **Dependencies**: T001
- **Acceptance Criteria**:
  - `GET /health` returns `{"status":"ok","database":"connected","timestamp":"..."}`
  - CORS allows `http://localhost:5173` only, blocks other origins
  - Helmet sets security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options)
  - Winston logs to stdout in JSON format with correlation ID (UUIDv4) per request
  - Errors return structured JSON: `{"error":{"code":"...", "message":"..."}}`

---

#### **T004**: Authentication System (JWT + Refresh Tokens)
- **Category**: Backend + Security
- **Sprint**: 1
- **Description**: Implement Passport.js local strategy with bcrypt password hashing (10 rounds), JWT token generation (7-day expiry per FR-015), refresh token storage in database `sessions` table, and logout endpoint that invalidates refresh tokens. Add Express middleware to extract user ID/role from JWT for protected routes.
- **Dependencies**: T002 (User model exists), T003 (backend foundation)
- **Acceptance Criteria**:
  - `POST /api/v1/auth/register` creates user with bcrypt-hashed password, validates email format and password strength (min 8 chars)
  - `POST /api/v1/auth/login` returns JWT (7-day expiry) + refresh token stored in `sessions` table
  - `POST /api/v1/auth/logout` invalidates refresh token, preventing reuse
  - Protected routes verify JWT signature and extract `userId` + `role` (USER/ORGANIZER/ADMIN)
  - JWT_SECRET loaded from environment variable, never hardcoded

---

#### **T005**: User Profile Management
- **Category**: Backend
- **Sprint**: 1
- **Description**: Implement authenticated endpoints for user profile operations: get current user (`GET /users/me`), update profile fields (`PATCH /users/me`), and manage privacy settings (`privacyPublicProfile`, `privacyShareReviews`). Ensure users can only access/modify their own profile (authorization check).
- **Dependencies**: T004 (auth middleware)
- **Acceptance Criteria**:
  - `GET /api/v1/users/me` returns current user profile (excludes `passwordHash`)
  - `PATCH /api/v1/users/me` updates `displayName`, `profilePhotoUrl`, privacy settings
  - Returns 401 if JWT missing/invalid, 403 if user tries to access another user's profile
  - Privacy settings control visibility of profile in future social features

---

#### **T006**: Security Configuration & Secrets Management
- **Category**: Security
- **Sprint**: 1
- **Description**: Document all security architecture decisions in `docs/security/security_decisions.md` (Security ADR): JWT vs session-based auth rationale, bcrypt rounds justification, PII encryption strategy, location rounding approach, rate limiting thresholds. Verify all secrets loaded from environment variables with validation on startup.
- **Dependencies**: T001, T004
- **Acceptance Criteria**:
  - `docs/security/security_decisions.md` created with ADRs for: authentication method, password hashing, JWT expiry, PII handling, location privacy
  - Backend validates required env vars on startup (`DATABASE_URL`, `JWT_SECRET`, `SMTP_HOST`), exits with clear error if missing
  - No secrets hardcoded in code; `.env` in `.gitignore`
  - README documents secret generation: `openssl rand -base64 32` for JWT_SECRET

---

### Sprint 2: Discovery & Exploration

---

#### **T007**: Locations & Experiences CRUD (Admin-only)
- **Category**: Backend
- **Sprint**: 2
- **Description**: Implement admin-only endpoints to create/update/delete Locations, Categories, and Experiences. Validate PostGIS coordinates, handle JSONB `sustainabilityData` field, store photo URLs as string arrays. Add role check middleware (ADMIN role required).
- **Dependencies**: T004 (auth + RBAC), T002 (models)
- **Acceptance Criteria**:
  - `POST /api/v1/experiences` creates experience with PostGIS geography point (admin-only)
  - Validates coordinates are valid WGS84 (lat: -90 to 90, lon: -180 to 180)
  - `PATCH /api/v1/experiences/:id` updates fields including JSONB `sustainabilityData`
  - Returns 403 if non-admin user attempts creation
  - Seed script populates 5-10 sample experiences for testing

---

#### **T008**: Public Experience Search & Browse
- **Category**: Backend
- **Sprint**: 2
- **Description**: Implement `GET /api/v1/experiences` with filters (category, difficulty, proximity search), pagination, and relevance ranking per FR-007a (search term match quality + geographic proximity + user ratings). Use PostGIS `ST_DWithin` for radius queries, PostgreSQL full-text search for `name || description`.
- **Dependencies**: T007 (experiences exist), T002 (full-text index)
- **Acceptance Criteria**:
  - `GET /api/v1/experiences?q=hiking&lat=40.4&lon=-3.7&radius=25` returns experiences within 25km sorted by relevance
  - Filters: `category`, `difficulty`, `lat+lon+radius` (all optional)
  - Pagination: `page` (default 1), `limit` (default 20, max 100)
  - Response includes aggregate rating and review count per experience
  - No authentication required (public endpoint per FR-016a)

---

#### **T009**: Experience Detail View (Backend)
- **Category**: Backend
- **Sprint**: 2
- **Description**: Implement `GET /api/v1/experiences/:id` returning full experience details (description, photos array, difficulty, duration, seasonality, sustainability data, location with coordinates, category, aggregate rating). Include related location information and category name.
- **Dependencies**: T007
- **Acceptance Criteria**:
  - Returns complete experience object with nested `location` and `category` objects
  - Coordinates returned as `{lat, lon}` JSON (converted from PostGIS geography)
  - Aggregate rating calculated from reviews (average stars, total count)
  - Returns 404 if experience ID not found
  - Public endpoint (no auth required)

---

#### **T010**: Frontend Layout & Navigation (Mobile-First)
- **Category**: Frontend
- **Sprint**: 2
- **Description**: Create React app foundation with React Router, Tailwind CSS mobile-first layout, responsive navigation bar with hamburger menu, and route structure for Home, Search, Experience Detail, Login, Profile. Configure Vite dev server to proxy API requests to backend.
- **Dependencies**: T001 (frontend service running)
- **Acceptance Criteria**:
  - Responsive navbar: hamburger menu on mobile (<768px), horizontal menu on desktop
  - Routes configured: `/`, `/search`, `/experiences/:id`, `/login`, `/profile`
  - Tailwind mobile-first breakpoints applied (base styles for mobile, `md:` for desktop)
  - Vite proxy: `http://localhost:5173/api/*` forwards to `http://localhost:3000/api/*`
  - Touch-friendly tap targets (min 44x44px per mobile UX guidelines)

---

#### **T010A**: Onboarding Carousel (Figma `Travel App Design`)
- **Category**: Frontend / UX
- **Sprint**: 2
- **Description**: Implement the 3-screen onboarding experience exactly as defined in Figma nodes `1:248`, `1:274`, and `1:298` (file `W10oAPU5nqsBoCP7FSoJ4A`). Includes hero imagery with rounded bottom corners, skip button, accent typography (`#FF6900` keyword), pagination dots, and CTA buttons (“Empezar”, “Siguiente”). Add `/onboarding` route and mobile-first carousel with swipe gestures. Persist completion in `localStorage` (key `travelguia.onboardingCompleted`) and fall back to showing onboarding again if persistence not available (fail-safe per security guidelines). Ensure assets load securely and degrade gracefully offline.
- **Dependencies**: T010 (routing/shell), design tokens from plan section 4
- **Acceptance Criteria**:
  - `/onboarding` renders full-height mobile layout matching Figma spacing, colors, and copy (±2px tolerance, 30px headline, 14px body)
  - Pagination indicator reflects active slide, accessible via keyboard and screen readers (`role="tablist"`, `aria-label` per dot)
  - Skip button (“Saltar”) bypasses carousel and stores completion flag; CTA (“Empezar/Siguiente”) advances slides and finishes experience on last screen
  - Remote hero images load from provided asset URLs with skeleton placeholder + error fallback (solid gradient background) to avoid blank screens
  - Users who completed onboarding are redirected to `/` on subsequent visits; if storage unavailable, onboarding shows but interaction remains functional without throwing errors

---

#### **T011**: Experience Search & Browse UI
- **Category**: Frontend
- **Sprint**: 2
- **Description**: Build search page with filters (category dropdown, difficulty chips, location input with geocoding), results list view showing experience preview cards (photo, name, location, difficulty, rating), and loading/empty states. Integrate with `GET /api/v1/experiences` endpoint when it lands; until T008 ships, consume the mock search service (`src/mocks/experiences.ts`) to unblock UI work. Pagination controls must be API-ready so switching data sources does not require refactoring.
- **Dependencies**: T008 (search API for production), T010 (layout)
- **Acceptance Criteria**:
  - Filter controls: category dropdown (from `GET /api/v1/categories` or mocked list), difficulty chips (EASY/MODERATE/CHALLENGING/EXPERT)
  - Location search input uses OpenStreetMap Nominatim for geocoding (city/region → lat/lon)
  - Results display as cards: primary photo, name, location name, difficulty badge, star rating
  - Pagination: "Load More" button or infinite scroll on mobile with stubbed total counts until real API is connected
  - Empty state: "No experiences found. Try adjusting your filters."

---

#### **T012**: Map View with Leaflet
- **Category**: Frontend
- **Sprint**: 2
- **Description**: Integrate Leaflet.js with OpenStreetMap tiles, display experience markers on map with clustering for nearby points, implement marker click to show experience preview popup, and synchronize map bounds with search filters (update markers when filters change).
- **Dependencies**: T008 (search API with coordinates), T010 (layout)
- **Acceptance Criteria**:
  - Map centered on search location (default: Spain, lat=40.4, lon=-3.7, zoom=6)
  - Experience markers plotted using PostGIS coordinates
  - Marker clustering when zoom level < 10 (prevent overcrowding)
  - Click marker → popup with experience name, photo thumbnail, "View Details" link
  - Map bounds sync: panning map updates search results (optional: use map viewport as proximity filter)

---

#### **T013**: Experience Detail Page UI
- **Category**: Frontend
- **Sprint**: 2
- **Description**: Build experience detail page showing full information (photo gallery, description, difficulty badge, duration, seasonality tags, sustainability info, safety notes, access requirements), location map (single marker), and aggregate rating display. Handle missing optional fields gracefully (e.g., no sustainability data → hide section). Until T009 ships, consume a mock detail service mirroring the API contract so UI work is unblocked and easily switchable to real data.
- **Dependencies**: T009 (detail API), T012 (map component)
- **Acceptance Criteria**:
  - Photo gallery: swipeable carousel on mobile, grid on desktop
  - Metadata displayed: difficulty badge (color-coded), estimated duration (minutes → hours), seasonality (month chips)
  - Map shows single marker for experience location (exact or approximate per FR-009)
  - Sustainability section: displays JSONB data if present, hidden if null
  - Aggregate rating: star icons + "(N reviews)" text, links to reviews section

---

### Sprint 3: Community & Events

---

#### **T014**: Reviews & Ratings (Backend)
- **Category**: Backend
- **Sprint**: 3
- **Description**: Implement `POST /api/v1/reviews` (authenticated, 1-5 star rating + optional 500-char text), `PATCH /api/v1/reviews/:id` (edit within 24hrs per FR-019a, check `createdAt`), `DELETE /api/v1/reviews/:id` (soft delete with `deletedAt` timestamp per FR-019b). Add `GET /api/v1/reviews?experience=:id` for public review listing (exclude soft-deleted).
- **Dependencies**: T004 (auth), T002 (Review model)
- **Acceptance Criteria**:
  - `POST /api/v1/reviews` validates: `rating` (1-5 integer), `reviewText` (max 500 chars), `experienceId` (exists)
  - `PATCH /api/v1/reviews/:id` returns 403 if `(now - createdAt) > 24 hours`, updates `editedAt` timestamp
  - `DELETE /api/v1/reviews/:id` sets `deletedAt` (soft delete), review excluded from `GET /reviews` queries
  - Unique constraint enforced: `(experienceId, userId, createdAt)` prevents duplicate reviews (allows multiple over time)
  - Audit logging: `review.create`, `review.edit`, `review.delete` events with correlation ID

---

#### **T015**: PII Sanitization & Rate Limiting
- **Category**: Security
- **Sprint**: 3
- **Description**: Add **sanitize-html** middleware to strip PII patterns (email addresses, phone numbers, street addresses) from `reviewText` and `commentText` before storage per FR-032. Implement **express-rate-limit** middleware on review/comment POST endpoints: 5 requests per user per hour per FR-033.
- **Dependencies**: T014 (reviews endpoint)
- **Acceptance Criteria**:
  - Sanitization regex strips: emails (`/\S+@\S+\.\S+/gi`), phone numbers (`/\d{3}[-.]?\d{3}[-.]?\d{4}/g`), street addresses (pattern match "123 Main St")
  - Test: submitting review with "Contact me at user@example.com" → stored as "Contact me at [email removed]"
  - Rate limiting: 6th review POST within 1 hour returns 429 Too Many Requests with `Retry-After` header
  - Rate limit keyed by `userId` (from JWT), not IP address
  - Winston logs rate limit violations: `security.rate_limit_exceeded`

---

#### **T016**: Comments (Backend)
- **Category**: Backend
- **Sprint**: 3
- **Description**: Implement `POST /api/v1/comments` (authenticated, max 280 chars per FR-021, linked to `experienceId`). Apply same PII sanitization and rate limiting as reviews. Add `GET /api/v1/comments?experience=:id` for public comment listing sorted by `createdAt DESC`.
- **Dependencies**: T015 (sanitization/rate limit middleware)
- **Acceptance Criteria**:
  - `POST /api/v1/comments` validates: `commentText` (max 280 chars), `experienceId` (exists)
  - Sanitization applied before storage (same middleware as T015)
  - Rate limit: 5 comments per user per hour (shares limit with reviews or separate? Spec: separate)
  - `GET /api/v1/comments?experience=:id` returns comments with user `displayName` and `profilePhotoUrl`
  - Comments immutable after creation (no edit/delete for MVP simplicity)

---

#### **T017**: Favorites (Backend + Frontend)
- **Category**: Fullstack
- **Sprint**: 3
- **Description**: Implement authenticated endpoints `POST /api/v1/favorites` (save experience), `DELETE /api/v1/favorites/:id` (remove), `GET /api/v1/favorites` (list saved experiences). Add frontend "Favorite" button (heart icon) on experience cards and detail page, toggle state based on user's favorites list.
- **Dependencies**: T004 (auth), T009 (experience data)
- **Acceptance Criteria**:
  - `POST /api/v1/favorites` creates favorite with unique constraint `(userId, experienceId)`, returns 409 if duplicate
  - `DELETE /api/v1/favorites/:id` removes favorite, returns 404 if not found or not owned by user
  - `GET /api/v1/favorites` returns array of full experience objects (joined query)
  - Frontend: heart icon filled if favorited, hollow if not; click toggles state and calls API
  - Requires authentication: show "Log in to save favorites" message if unauthenticated

---

#### **T018**: Reviews & Comments UI
- **Category**: Frontend
- **Sprint**: 3
- **Description**: Build review submission form (star rating picker, textarea with 500-char limit, submit button) on experience detail page. Display existing reviews list with user name, rating stars, date, review text, and "(edited)" indicator if `editedAt` present. Show comments list below reviews. Handle authentication requirement (redirect to login if not authenticated).
- **Dependencies**: T014 (reviews API), T016 (comments API), T013 (detail page)
- **Acceptance Criteria**:
  - Star rating input: 5 clickable stars, highlights on hover/select
  - Review textarea: character counter (500 max), real-time validation
  - Submit button disabled if not authenticated or rating not selected
  - Reviews list: sorted by `createdAt DESC`, shows "(edited)" tag if `editedAt` present
  - Comments list: sorted chronologically, shows user avatar + displayName

---

#### **T019**: Events Calendar (Backend)
- **Category**: Backend
- **Sprint**: 3
- **Description**: Implement `GET /api/v1/events` (public, filterable by `startDate`, `endDate`, `locationId`, `experienceId`), `POST /api/v1/events` (ORGANIZER role required per FR-023), and admin endpoints `POST /api/v1/admin/users/:id/approve-organizer` (grant ORGANIZER role with audit log), `DELETE /api/v1/admin/users/:id/revoke-organizer`.
- **Dependencies**: T004 (RBAC), T002 (Event model)
- **Acceptance Criteria**:
  - `POST /api/v1/events` validates: `title`, `description`, `eventDate`, exactly one of `experienceId` or `locationId` (mutually exclusive per FR-023)
  - Returns 403 if user role is USER (not ORGANIZER/ADMIN)
  - `POST /api/v1/admin/users/:id/approve-organizer` sets `role=ORGANIZER`, logs audit event `user.role_change` with admin ID
  - `GET /api/v1/events?startDate=2025-12-01&endDate=2025-12-31` returns events in date range
  - Event response includes organizer `displayName` and linked experience/location name

---

#### **T020**: Events Calendar UI
- **Category**: Frontend
- **Sprint**: 3
- **Description**: Build calendar view component showing upcoming events as date-sorted list (MVP: simple list, not full calendar grid). Display event cards with title, date/time, organizer name, linked experience/location name, and description. Add filter controls for date range. Organizers can create events via form (role check: show form only if user is ORGANIZER).
- **Dependencies**: T019 (events API), T010 (layout)
- **Acceptance Criteria**:
  - Events displayed as chronological list: event cards with date, title, organizer, linked experience/location
  - Date range filter: "Upcoming" (default: next 30 days), "This Weekend", "Custom Range" (date pickers)
  - Create event form (ORGANIZER-only): title, description, date/time picker, select Experience OR Location (radio buttons)
  - Form hidden if user is not ORGANIZER: show "Apply to become an event organizer" link
  - Event card links to experience detail page if `experienceId` present

---

### Sprint 4: Hardening & Production Readiness

---

#### **T021**: Location Privacy & Visit History
- **Category**: Backend + Security
- **Sprint**: 4
- **Description**: Implement visit history endpoints `POST /api/v1/visit-history` (requires `consentGiven=true` per FR-028), `GET /api/v1/visit-history` (returns user's visits with `visibility` control), `DELETE /api/v1/visit-history` (clear all visits per FR-029). Add location rounding middleware: user-submitted coordinates (future feature) rounded to 3 decimal places (~100m precision) to protect home addresses per FR-009.
- **Dependencies**: T004 (auth), T002 (VisitHistory model)
- **Acceptance Criteria**:
  - `POST /api/v1/visit-history` validates `consentGiven=true`, rejects if `false` (explicit consent required)
  - User can set `visibility=PRIVATE` (default) or `PUBLIC` per visit
  - `DELETE /api/v1/visit-history` hard-deletes all visits for current user (GDPR compliance)
  - Location rounding function: `roundCoordinates(lat, lon)` rounds to 3 decimals, applied to future user-submitted coordinates
  - Winston logs scrub location coordinates: audit events store `experienceId`, not `lat/lon`

---

#### **T022**: End-to-End Testing (Critical Flows)
- **Category**: Testing/QA
- **Sprint**: 4
- **Description**: Write Playwright E2E tests for critical user flows: (1) unauthenticated user searches and browses experiences, (2) user registration and login, (3) authenticated user submits review and saves favorite, (4) organizer creates event. Run tests in mobile viewport (375x667) and desktop (1920x1080).
- **Dependencies**: T008, T011, T014, T017, T019 (all features complete)
- **Acceptance Criteria**:
  - Test 1: Visit `/`, search "hiking", filter by difficulty=EASY, click experience card → detail page loads
  - Test 2: Register new user, login, verify JWT stored, `GET /users/me` succeeds
  - Test 3: Submit 4-star review with text, verify appears in reviews list; click favorite button, verify saved
  - Test 4: Login as ORGANIZER, create event linked to experience, verify appears in calendar
  - Tests run in CI pipeline (GitHub Actions) on every commit to `main`

---

#### **T023**: Observability & Monitoring
- **Category**: DevOps/Infra
- **Sprint**: 4
- **Description**: Configure Winston production logging (JSON stdout), implement PII scrubbing filter (strip emails, coordinates from logs), add Prometheus metrics endpoint `GET /metrics` (request count, latency histogram, error rate), and create basic Grafana dashboard JSON for monitoring (Docker Compose service for local testing).
- **Dependencies**: T003 (Winston configured)
- **Acceptance Criteria**:
  - Winston transport filters PII: `email` field replaced with `[REDACTED]`, coordinates replaced with `experienceId`
  - Correlation IDs (UUIDv4) propagate through request lifecycle, appear in all log entries
  - Prometheus metrics: `http_requests_total`, `http_request_duration_seconds`, `active_users_gauge`
  - Grafana dashboard: request rate, p95 latency, error rate (4xx/5xx), active connections
  - Log levels configurable via `LOG_LEVEL` env var (dev: debug, prod: info)

---

#### **T024**: Production Deployment Preparation
- **Category**: DevOps/Infra
- **Sprint**: 4
- **Description**: Create production `docker-compose.prod.yml` with environment-based config (secrets from Docker Secrets or env vars), HTTPS termination (nginx reverse proxy), database connection pooling, and health checks. Document deployment process in `docs/deployment.md`: container registry push, database migrations, zero-downtime deployment strategy.
- **Dependencies**: T001 (Docker Compose), T002 (migrations)
- **Acceptance Criteria**:
  - `docker-compose -f docker-compose.prod.yml up` runs production build (backend minified, frontend static assets)
  - Nginx reverse proxy terminates HTTPS (Certbot for Let's Encrypt), sets security headers (HSTS, CSP)
  - Database connection pool: max 20 connections (Prisma config), health check queries every 30s
  - `docs/deployment.md` documents: build images, push to registry, run migrations (`prisma migrate deploy`), rolling update
  - Smoke test script: `curl https://api.travelguia.example/health` returns 200 OK

---

#### **T025**: Performance Optimization & Load Testing
- **Category**: Testing/QA
- **Sprint**: 4
- **Description**: Optimize frontend bundle size (code splitting, lazy loading routes, image optimization with WebP), configure Vite build for production (minification, tree-shaking), and run load tests with k6 or Artillery to validate SC-006 (1,000 concurrent users) and SC-005 (<3s load time on 4G). Profile slow queries and add missing database indexes.
- **Dependencies**: T024 (production build)
- **Acceptance Criteria**:
  - Frontend bundle < 500KB initial load (gzipped), lazy load `/profile` and `/events` routes
  - Images served as WebP with fallback to JPEG, responsive `srcset` for mobile/desktop
  - Load test: 1,000 concurrent users browsing `/experiences` → p95 response time < 500ms, 0% error rate
  - Lighthouse mobile score: Performance > 85, Accessibility > 90
  - Database slow query log: no queries > 100ms (add composite indexes if needed)

---

## 4) Security & Privacy Tasks Summary

Security and privacy requirements are integrated throughout sprints per constitution Security by Design principle:

- **T004** (Sprint 1): JWT authentication with bcrypt password hashing, 7-day token expiry, refresh token revocation
- **T006** (Sprint 1): Security ADR documentation, secrets management validation, environment variable enforcement
- **T015** (Sprint 3): PII sanitization middleware (strip emails/phones from reviews), rate limiting (5 requests/hour)
- **T021** (Sprint 4): Location privacy (coordinate rounding), visit history with explicit consent, GDPR-compliant deletion
- **T023** (Sprint 4): PII scrubbing in logs, audit event logging with correlation IDs

**Cross-cutting security measures** (applied in all relevant tasks):
- Input validation (Joi schemas on all POST/PATCH endpoints)
- Parameterized queries (Prisma prevents SQL injection)
- CORS whitelist (only frontend origin allowed)
- HTTPS in production (nginx reverse proxy)
- Role-based access control (USER/ORGANIZER/ADMIN middleware checks)

---

## 5) Dependency & Order View

**Natural execution order of epics** (strict dependencies):

1. **Infrastructure & Environment** (T001) → Database & Schema (T002) → Backend Foundation (T003)
2. **Authentication & Authorization** (T004, T005, T006) → unlocks all authenticated features
3. **Admin Content Management** (T007) → populates database with experiences
4. **Public Discovery Features** (T008, T009, T011, T012, T013) → anonymous browsing works
5. **Community Features** (T014, T015, T016, T017, T018) → authenticated engagement
6. **Events System** (T019, T020) → organizer role workflow
7. **Hardening & Production** (T021, T022, T023, T024, T025) → deployment ready

**Tasks that MUST NOT be deferred to last sprint:**

- **T006 (Security ADR documentation)**: Required in Sprint 1 to guide all subsequent security decisions
- **T015 (PII sanitization + rate limiting)**: Must be implemented BEFORE reviews/comments go live (Sprint 3, not Sprint 4)
- **T021 (Location privacy)**: Location rounding middleware needed before any user-submitted coordinates feature (Sprint 4 acceptable for MVP since coordinates are admin-only)

**Critical path tasks** (block multiple downstream tasks):
- T001 (Docker) → blocks all development
- T002 (Prisma schema) → blocks all backend features
- T004 (Auth) → blocks all authenticated features (reviews, favorites, events)
- T007 (Admin CRUD) → blocks public search/browse (need sample data)

---

## 6) Post-MVP Enhancements

**Clearly marked as OUT OF SCOPE for initial MVP launch:**

1. **AI-Powered Recommendations** (Constitution Principle VI)
   - Event stream infrastructure (Kafka/RabbitMQ) for user interaction data
   - Collaborative filtering microservice (users who liked X also liked Y)
   - Vector embeddings for content-based recommendations (Pinecone/Weaviate)
   - `GET /api/v1/recommendations?user=:id` endpoint

2. **User-to-User Messaging** (Constitution roadmap, spec excludes per Assumption #10)
   - User-to-guide direct messaging for trip planning
   - Inbox/outbox UI with real-time notifications
   - Message sanitization (prevent spam/abuse)

3. **Native Mobile Apps** (iOS/Android)
   - React Native app consuming same REST API
   - Push notifications for event reminders, favorited experience updates
   - Offline mode with local SQLite cache + background sync

4. **Advanced Content Moderation**
   - Automated spam detection (ML model for review text classification)
   - Profanity filtering with localization (Spanish, English)
   - Image recognition for user-uploaded photos (future feature)

5. **Multi-Language UI** (i18n)
   - Support for English, Spanish, Portuguese, French
   - react-i18next integration, translation key management
   - Region-specific content (distance units: km vs miles)

6. **Partner API with Rate Limiting**
   - Read-only API for tourism boards, travel agencies
   - API key authentication (already designed in plan.md)
   - Per-key rate limiting (Redis token bucket)

7. **Advanced Analytics Dashboard** (Admin)
   - Metrics: popular experiences, user growth, review sentiment analysis
   - Geographic heatmap of experience views
   - Charts: Chart.js or Recharts visualizations

8. **Offline-First PWA**
   - Service Worker for offline caching
   - Background sync for favorited experiences
   - Install prompt for "Add to Home Screen"

9. **User-Generated Experience Submissions**
   - Form for users to propose new experiences (admin moderation queue)
   - Photo upload with Sharp image processing (admin approval required)
   - Duplicate detection (geospatial proximity check)

10. **Data Retention Automation** (GDPR compliance per FR-034)
    - Cron job: hard-delete soft-deleted reviews after 90 days
    - User data export: `GET /api/v1/users/me/export` (JSON download)
    - Account deletion: `DELETE /api/v1/users/me` with cascade

---

## Task Statistics

**Total Tasks**: 25
**By Sprint**:
- Sprint 1 (Foundations): 6 tasks
- Sprint 2 (Discovery): 7 tasks
- Sprint 3 (Community): 7 tasks
- Sprint 4 (Hardening): 5 tasks

**By Category**:
- Backend: 10 tasks
- Frontend: 6 tasks
- DevOps/Infra: 4 tasks
- Security: 3 tasks (+ security integrated in 8 other tasks)
- Data/DB: 1 task
- Testing/QA: 2 tasks
- Fullstack: 1 task

**Estimated Duration**: 6-8 weeks with 2-person team (1 backend, 1 frontend) working in parallel after Sprint 1 foundation.

---

**Next Step**: Begin implementation with Sprint 1, Task T001 (Docker Compose environment setup). Refer to `specs/001-mvp-core/quickstart.md` for detailed setup instructions.
