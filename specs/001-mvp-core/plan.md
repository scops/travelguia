# Implementation Plan: travelguia MVP

**Branch**: `001-mvp-core` | **Date**: 2025-11-18 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-mvp-core/spec.md`

## Summary

travelguia is a mobile-first web platform for discovering, evaluating, and planning nature travel experiences. The MVP provides search and discovery, detailed experience information with maps, user authentication, reviews/ratings, onboarding storytelling, and event calendar functionality. Admin-curated content ensures quality while user-generated reviews build community. The architecture separates a secure REST API backend from a responsive web frontend, both containerized for consistent development and deployment. The initial user journey now incorporates the `Travel App Design` onboarding sequence from Figma (node `1:248`), which defines hero imagery, typographic scale, and CTA patterns that must be reflected in the frontend roadmap.

## 1) Architectural Overview

The travelguia MVP follows a clean three-tier architecture with a mobile-first progressive web app consuming a secured REST API backed by a relational database. The backend handles all business logic, authentication, data persistence, and third-party integrations (maps, email). The frontend focuses on responsive UI, user interactions, and offline-ready caching. All components run in Docker containers for development parity and simplified deployment.

```text
┌─────────────────────────────────────────┐
│  Client (Mobile Browser / Desktop)     │
│  ├─ Progressive Web App (React)        │
│  └─ Service Worker (caching)           │
└──────────────┬──────────────────────────┘
               │ HTTPS/REST
               ↓
┌──────────────────────────────────────────┐
│  Backend API (Node.js + Express)        │
│  ├─ Authentication (JWT + sessions)     │
│  ├─ Authorization (RBAC)                │
│  ├─ Business Logic & Validation         │
│  └─ API Routes (/api/v1/*)              │
└──────────────┬────────────┬──────────────┘
               │            │
               ↓            ↓
       ┌───────────┐  ┌──────────────┐
       │PostgreSQL │  │External APIs │
       │  Database │  │├─ Maps (OSM) │
       └───────────┘  │└─ Email (SMTP)│
                      └──────────────┘
```

## 2) Technology Stack Choices

### Backend

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **Language/Runtime** | Node.js 20 LTS | Excellent container support, vast ecosystem, async I/O ideal for API workloads, JSON-native for geo data, strong TypeScript support for type safety |
| **Framework** | Express.js 4.x | Battle-tested, minimalist, extensive middleware ecosystem, easy to secure with helmet/cors, well-documented for small teams |
| **Validation** | Joi + express-validator | Schema-based validation prevents injection attacks, integrates with Express middleware, clear error messages |
| **Authentication** | Passport.js + JWT | Industry standard, supports multiple strategies (local, future OAuth2), JWT enables stateless API for scalability |
| **ORM/Query** | Prisma 5.x | Type-safe database access, migration management, prevents SQL injection, excellent DX for small teams |
| **Security** | helmet, cors, bcrypt, express-rate-limit | helmet sets security headers, cors controls API access, bcrypt for password hashing, express-rate-limit prevents spam/abuse (5 requests/hour for reviews/comments per FR-033) |

**Why this stack for travelguia:**
- Node.js excels at geospatial APIs and JSON handling (maps, coordinates)
- Express middleware model simplifies auth gates for authenticated vs public routes
- Prisma migrations track schema evolution critical for iterative MVP development
- JWT enables future mobile native apps without session complexity
- Container-friendly: single `npm install`, no system dependencies beyond Node

### Frontend

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **Framework** | React 18.x | Component reusability critical for mobile-first responsive design, vast ecosystem, progressive enhancement support |
| **Routing** | React Router 6.x | Client-side routing for SPA, supports code splitting for mobile performance |
| **State Management** | React Context + TanStack Query | Context for auth state, TanStack Query for server state caching (reduces API calls on mobile networks) |
| **UI Toolkit** | Tailwind CSS 3.x | Mobile-first utilities, rapid responsive design, small bundle size, accessibility utilities built-in |
| **Maps** | Leaflet.js + react-leaflet | Open-source (no vendor lock-in), lightweight, mobile-optimized touch controls, OSM integration |
| **Build Tool** | Vite 5.x | Fast dev server critical for rapid iteration, optimized production builds, PWA plugin support |

**Why this stack for travelguia:**
- React hooks simplify mobile-responsive behavior (viewport detection, touch gestures)
- Tailwind mobile-first breakpoints align with constitution's Mobile-First Design principle
- Leaflet handles offline map tiles for future PWA capabilities
- Vite enables sub-3-second load times (success criterion SC-005)
- TanStack Query caches search results (5min cache aligns with edge cases spec)

### Database and Storage

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **Primary Database** | PostgreSQL 16 | PostGIS extension for geospatial queries, ACID compliance for reviews/ratings integrity, row-level security for PII |
| **Caching** | Redis 7.x (deferred to post-MVP) | Future: session storage, search result caching; not critical for 1K concurrent users (SC-006) |
| **File Storage** | Local filesystem (MVP), S3-compatible (production) | Admin-curated photos stored as static assets, future migration path to object storage |

**Why PostgreSQL for travelguia:**
- PostGIS native support for location queries (experiences near coordinates, distance calculations)
- JSONB columns for flexible sustainability metadata without schema changes
- Full-text search for experience names/descriptions (relevance ranking per clarifications)
- Row-level security isolates user PII (email, privacy settings)
- Proven container images for Docker Compose development

### Supporting Services

| Service | Choice | Rationale |
|---------|--------|-----------|
| **Maps/Geocoding** | OpenStreetMap (Nominatim) + Leaflet | Open-source, no API costs for MVP, privacy-friendly (no tracking), supports Spanish-speaking regions |
| **Email** | Nodemailer + SMTP (SendGrid/Mailgun) | Standard Node.js library, swappable SMTP providers, transactional emails for password reset |
| **Image Processing** | Sharp (Node.js library) | **Admin-only**: Resize/optimize admin-uploaded photos via separate admin script (not exposed to user endpoints); spec excludes user photo uploads for MVP |
| **Logging** | Winston + JSON format | Structured logging for observability, PII scrubbing capabilities, container stdout compatibility |

**Security by Design alignment:**
- All services configured via environment variables (no hardcoded secrets)
- OSM/Nominatim avoids third-party tracking of user searches
- Winston JSON logs enable PII scrubbing before storage (constitution requirement)
- Nodemailer supports TLS for email security

## 3) Backend Design – API and Security

### Main Resource Types

**Core Entities:**
- `Users` - Account management, authentication, privacy settings
- `Locations` - Geographic places (coordinates, regions, countries)
- `Experiences` - Nature destinations/activities linked to locations
- `Reviews` - User ratings (1-5 stars) and text feedback on experiences
- `Comments` - Brief tips/updates on experiences
- `Events` - Scheduled activities linked to Experience OR Location
- `Favorites` - User-saved experiences
- `Categories` - Experience classification (hiking, wildlife, etc.)

### API Endpoint Design

**Public endpoints (no auth required per FR-016a):**
```
GET    /api/v1/experiences          # Search & browse (filters, pagination, geo queries)
GET    /api/v1/experiences/:id      # Experience details
GET    /api/v1/locations/:id        # Location details
GET    /api/v1/reviews?experience=:id  # Read reviews for experience
GET    /api/v1/events                # Calendar events (filterable)
GET    /api/v1/categories            # List categories for filters
```

**Authenticated endpoints (JWT required per FR-016b):**
```
POST   /api/v1/auth/register        # Create account (email + password)
POST   /api/v1/auth/login           # Login (returns JWT)
POST   /api/v1/auth/logout          # Invalidate session
GET    /api/v1/users/me             # Current user profile
PATCH  /api/v1/users/me             # Update profile/privacy settings
GET    /api/v1/favorites            # List saved experiences
POST   /api/v1/favorites            # Save experience
DELETE /api/v1/favorites/:id        # Remove favorite
POST   /api/v1/reviews              # Create review
PATCH  /api/v1/reviews/:id          # Edit review (24hr window, FR-019a)
DELETE /api/v1/reviews/:id          # Delete review (anytime, FR-019b)
POST   /api/v1/comments             # Add comment to experience
```

**Admin/Organizer endpoints (role-based per FR-023a):**
```
POST   /api/v1/events               # Create event (organizer role required)
PATCH  /api/v1/events/:id           # Update event
DELETE /api/v1/events/:id           # Delete event
POST   /api/v1/experiences          # Create experience (admin only, MVP)

# Admin-only organizer approval workflow (FR-023a)
POST   /api/v1/admin/users/:id/approve-organizer  # Approve user as organizer (includes identity verification, audit log, email notification)
DELETE /api/v1/admin/users/:id/revoke-organizer   # Revoke organizer role
```

### Authentication & Authorization

**End-user authentication:**
- **Registration**: Email + password (bcrypt hashing, 10 rounds)
- **Login**: Passport local strategy validates credentials, issues JWT (7-day expiry per FR-015) with refresh token stored in database
- **Logout**: Invalidates refresh token in `sessions` table (JWT revocation strategy); short-lived JWTs naturally expire
- **Authorization**: Express middleware checks JWT on protected routes, extracts user ID/role
- **Session management**: Short-lived JWTs (7 days) + refresh token rotation for security; logout removes refresh token from database to prevent reuse

**Future partner API access:**
- API keys stored in `api_keys` table (hashed like passwords)
- Separate middleware validates `X-API-Key` header
- Rate limiting per key (future: Redis-backed)
- Scoped permissions (read-only vs full access)

### Security by Design Considerations

**Security Architecture Decisions (ADRs):**
- All authentication, authorization, encryption, and PII handling decisions MUST be documented in `docs/security/security_decisions.md` per constitution principle II
- Security ADRs include: JWT vs session-based auth, bcrypt rounds, PII encryption at rest, location data rounding, rate limiting thresholds

**Secrets management:**
- All secrets via environment variables: `DATABASE_URL`, `JWT_SECRET`, `SMTP_PASSWORD`
- `.env.example` template with placeholders, never commit `.env`
- Production: Docker secrets or secret management service (AWS Secrets Manager, Vault)

**Input validation & sanitization:**
- Joi schemas validate all POST/PATCH request bodies before DB writes
- Express-validator for query params (experience IDs, pagination)
- Prisma parameterized queries prevent SQL injection
- DOMPurify on frontend for XSS prevention in user-generated content (reviews, comments)
- **sanitize-html** library on backend strips PII patterns (emails, phone numbers, precise addresses) from `reviewText` and `commentText` before storage per FR-032

**Logging & audit:**
- Winston JSON logs with correlation IDs (UUIDv4 per request)
- Audit events: `user.login`, `user.register`, `review.create`, `review.edit`, `review.delete`, `profile.update`
- **PII scrubbing**: Winston transport filters email, precise coordinates before log storage
- Log levels: `error` (exceptions), `warn` (validation failures), `info` (audit events), `debug` (dev only)

**CORS & HTTPS:**
- CORS middleware allows frontend domain only (whitelist)
- HTTPS required in production (handled by reverse proxy/load balancer)
- `Strict-Transport-Security` header via helmet
- SameSite cookies for future session-based auth

**Privacy & location data:**
- Precise user coordinates (from device GPS) stored only with explicit consent (FR-028)
- Experience locations can be approximate (spec allows "Approximate location" display)
- **Location rounding middleware**: User-submitted coordinates (future feature) rounded to 3 decimal places (~100m precision) to protect home addresses per FR-009 and constitution
- User location history stored in separate `visit_history` table with user-controlled visibility (FR-029)
- Location data scrubbed from logs (audit log stores experience ID, not coordinates)

**User-generated content safety:**
- Basic spam detection: rate limiting (5 reviews/hour per user), keyword blocklist
- Review moderation: flag if >500 chars or contains blocklisted terms, require manual approval (FR-022)
- Comment length limit: 280 chars to reduce abuse surface
- Content reported as abusive goes to moderation queue (post-MVP: admin dashboard)

## 4) Frontend Design – Mobile-First Web App

### Overall Architecture

**SPA with client-side routing:**
- React Router manages navigation without page reloads (fast on mobile)
- Code splitting by route (Home, Search, Experience Detail, Profile)
- Lazy loading for map component (Leaflet bundle only loaded when needed)
- Progressive Web App (PWA) with service worker for offline fallback (post-MVP full offline mode)

### Onboarding Flow (Figma handoff `Mobile App Interface Design`)

- Use the 3-screen onboarding carousel shown in the Figma file (`W10oAPU5nqsBoCP7FSoJ4A`, nodes `1:248`, `1:274`, `1:298`) as the authoritative visual reference for typography (30px headlines with accent color `#FF6900`), microcopy, pagination indicators, and CTA buttons.
- Implement dedicated `/onboarding` route that renders a swipeable carousel with hero photo (remote asset), overlayed status bar, skip action, and CTA (“Empezar”/“Siguiente”).
- Persist onboarding completion in localStorage (key `travelguia.onboardingCompleted`) to avoid re-showing after first run, falling back gracefully if storage denied (Security by Design fail-safe: default to showing onboarding if state unknown).
- Images fetched from the provided signed asset URLs must flow through the existing image optimization layer (future CDN). Add placeholder shimmer while loading to avoid CLS on low-end devices.
- Follow accessibility guidance: ensure pagination dots have `aria-label`/`role="tablist"`, CTA buttons meet WCAG contrast, and copy remains editable from CMS later.

**UI Shell & Navigation:**
- **Mobile (<768px)**: Bottom tab navigation (Home, Search, Map, Profile) + hamburger menu
- **Desktop (≥768px)**: Top horizontal navigation + sidebar filters
- **Header**: Logo, search bar, login/profile avatar
- **Responsive grid**: Tailwind breakpoints (`sm:`, `md:`, `lg:`) for experience cards

### Main Flow Implementation

**Search & Browse (US-001 to US-004):**
- Search page with text input (experience name) + geolocation autocomplete (Nominatim API)
- Filter sidebar: difficulty (checkboxes), category (radio), accessibility (toggles)
- Results display: Cards (mobile list) or grid (desktop), each with photo, name, rating, distance
- Map toggle button switches to Leaflet map view with markers clustered for performance
- Pagination (20 results per page) or infinite scroll (mobile UX decision post-research)

**Experience Details (US-005 to US-007):**
- Hero image carousel (swipe on mobile)
- Info sections: Description, Difficulty badge, Duration, Seasonality, Sustainability icons
- Interactive map: Leaflet centered on experience, marker with popup
- Reviews section: Star rating summary, review list (sorted chronologically per FR-020)
- "Save to Favorites" button (authenticated users only, shows login modal if not authenticated)

**Authentication (US-008 to US-010):**
- Modal dialogs for Register/Login (no page navigation, better mobile UX)
- Register form: Email, password, confirm password (client-side validation)
- Login form: Email, password, "Forgot password" link
- Profile page: Edit display name, upload profile photo, privacy toggles (make profile public, share review history)

**Reviews & Comments (US-011 to US-013):**
- Star rating component (tap to select 1-5 stars)
- Textarea for review text (500 char limit shown as counter)
- "Edit" button shows within 24hrs per FR-019a (countdown timer)
- "Delete" button always visible per FR-019b (confirmation modal)
- Comments: Simple form below reviews, 280 char limit

**Events Calendar (US-014, US-015):**
- Calendar component (react-big-calendar or simpler custom component)
- Month view (mobile) or week view (desktop)
- Event cards: Title, date/time, organizer name, link to linked Experience/Location
- Filter by date range and location (dropdown)

**Map Exploration (US-004, US-007):**
- Leaflet map full-screen toggle
- Search results as markers (clustered when zoomed out)
- Marker click opens popup with experience name, rating, "View Details" link
- User location marker (if geolocation permitted)

### API Consumption

**HTTP Client:**
- Axios with interceptors for JWT token injection (`Authorization: Bearer <token>`)
- Error handling: 401 → logout & redirect to login, 403 → "Access Denied" message, 500 → generic error page
- Request retries for network failures (exponential backoff on mobile flaky networks)

**TanStack Query (React Query):**
- `useQuery` for GET requests with 5min stale time (aligns with search result caching per spec edge cases)
- `useMutation` for POST/PATCH/DELETE (optimistic updates for favorites/reviews)
- Query invalidation on mutations (e.g., create review → invalidate experience reviews query)

### Performance & UX

**Mobile-first layout:**
- Tailwind mobile breakpoints: base styles for mobile, `sm:` for tablet, `md:` for desktop
- Touch targets minimum 44x44px (WCAG accessibility)
- Swipe gestures for image carousels (react-swipeable)

**Loading states:**
- Skeleton screens for experience cards while loading (better perceived performance than spinners)
- Suspense boundaries for lazy-loaded routes
- Optimistic UI: Favorites button shows "Saved" immediately, rolls back on failure

**Basic caching:**
- TanStack Query caches API responses in memory
- Service worker caches static assets (JS, CSS, images) for instant repeat visits
- Future: IndexedDB cache for offline experience details

**Accessibility:**
- Semantic HTML: `<nav>`, `<main>`, `<article>` for screen readers
- Keyboard navigation: Tab order, Enter/Space for buttons, Escape to close modals
- ARIA labels: `aria-label` for icon buttons, `aria-live` for loading states
- Color contrast: Tailwind ensures WCAG AA compliance for text
- Alt text: All experience photos have descriptive alt text (admin-provided)

## 5) Data Model and Persistence

### Relational Data Model

**Key Entities & Relationships:**

```
users (PII table - row-level security)
  ├── id (UUID, PK)
  ├── email (unique, encrypted at rest)
  ├── password_hash (bcrypt)
  ├── display_name
  ├── profile_photo_url
  ├── role (enum: user, organizer, admin)
  ├── privacy_public_profile (boolean)
  ├── privacy_share_reviews (boolean)
  ├── created_at, updated_at

locations
  ├── id (UUID, PK)
  ├── name
  ├── coordinates (PostGIS geography point)
  ├── region, country
  ├── accessibility_notes (text)

experiences
  ├── id (UUID, PK)
  ├── location_id (FK → locations)
  ├── name
  ├── description (text)
  ├── difficulty_level (enum: easy, moderate, challenging, expert)
  ├── category_id (FK → categories)
  ├── estimated_duration (interval)
  ├── seasonality (array of months)
  ├── sustainability_data (JSONB: certifications, eco-practices)
  ├── photos (array of URLs)
  ├── coordinates (PostGIS, may differ from location for precise access)
  ├── created_at, updated_at

reviews
  ├── id (UUID, PK)
  ├── experience_id (FK → experiences)
  ├── user_id (FK → users)
  ├── rating (integer 1-5)
  ├── review_text (text, max 500 chars)
  ├── created_at
  ├── edited_at (nullable, tracks edits within 24hr window)
  ├── UNIQUE (experience_id, user_id, created_at)  # Prevent spam, allow multiple over time

comments
  ├── id (UUID, PK)
  ├── experience_id (FK → experiences)
  ├── user_id (FK → users)
  ├── comment_text (text, max 280 chars)
  ├── created_at

events
  ├── id (UUID, PK)
  ├── organizer_id (FK → users, must have organizer role)
  ├── experience_id (FK → experiences, nullable)
  ├── location_id (FK → locations, nullable)
  ├── CHECK (experience_id IS NOT NULL XOR location_id IS NOT NULL)  # Mutually exclusive per clarifications
  ├── title
  ├── description (text)
  ├── event_date (timestamp with timezone)
  ├── duration (interval)
  ├── created_at, updated_at

favorites
  ├── id (UUID, PK)
  ├── user_id (FK → users)
  ├── experience_id (FK → experiences)
  ├── created_at
  ├── UNIQUE (user_id, experience_id)

categories
  ├── id (UUID, PK)
  ├── name (e.g., "Hiking", "Wildlife", "Water Sports")
  ├── description (text)

visit_history (opt-in, user-controlled visibility per FR-028, FR-029)
  ├── id (UUID, PK)
  ├── user_id (FK → users)
  ├── experience_id (FK → experiences)
  ├── visited_at (timestamp)
  ├── consent_given (boolean)
  ├── visibility (enum: private, public)
```

### Database Justification

**PostgreSQL + PostGIS:**
- Geospatial queries: "Find experiences within 50km of coordinates" (PostGIS ST_DWithin)
- Full-text search: `experiences.name`, `experiences.description` indexed for relevance ranking
- JSONB for sustainability data allows flexibility without schema migrations per iteration
- Row-level security on `users` table isolates PII (only user or admin can read own email)
- Proven performance for 1K concurrent users (SC-006) with connection pooling

**Migrations & Schema Evolution:**
- Prisma Migrate manages schema versions
- Migration files in `prisma/migrations/` tracked in git
- Dev workflow: `prisma migrate dev` creates migration + applies to local DB
- Production: `prisma migrate deploy` applies pending migrations (CI/CD automation)
- Rollback strategy: Revert migration commit, apply down migration manually (Prisma tracks applied migrations)

### Sensitive Data Protection

**PII columns:**
- `users.email`: Encrypted at rest via PostgreSQL TDE (Transparent Data Encryption) or application-level AES-256
- `users.password_hash`: Bcrypt (never stored plaintext)
- Location coordinates in `visit_history`: Only stored with `consent_given = true`, user can delete via FR-029

**Limiting location precision:**
- Admin can mark experience location as "approximate" (fuzzy marker on map)
- User home locations never collected (only search center coordinates, discarded after query)
- Logs scrub coordinates, store only experience IDs

**Data isolation:**
- Row-level security policies: Users can only UPDATE/DELETE own reviews, favorites, visit history
- Admin role bypasses RLS for moderation tasks
- Soft deletes for reviews (mark `deleted_at`) preserve rating aggregates while removing text

## 6) Infrastructure, Environments, and Containers

### Local Development (Docker Compose)

**Services:**
```yaml
services:
  backend:
    build: ./backend
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgresql://postgres:dev@db:5432/travelguia_dev
      JWT_SECRET: dev-secret-change-in-prod
    volumes: ["./backend:/app"]
    depends_on: [db]

  frontend:
    build: ./frontend
    ports: ["5173:5173"]  # Vite dev server
    environment:
      VITE_API_URL: http://localhost:3000/api/v1
    volumes: ["./frontend:/app"]

  db:
    image: postgis/postgis:16-3.4
    ports: ["127.0.0.1:5432:5432"]  # Bind to localhost only for security (prevent external access)
    environment:
      POSTGRES_PASSWORD: dev
    volumes: ["pgdata:/var/lib/postgresql/data"]

volumes:
  pgdata:
```

**Developer workflow:**
1. `docker-compose up` starts all services
2. Backend auto-reloads on code changes (nodemon)
3. Frontend hot-reload via Vite HMR
4. Database persists in Docker volume across restarts

### Environments

**Development (local Docker Compose):**
- `.env.development` file (not committed, template in `.env.example`)
- Seed data script: `npm run seed` populates sample experiences/reviews for testing
- Accessible at `http://localhost:5173`

**Production (containerized deployment):**
- `.env.production` file or environment variables injected by orchestrator
- Secrets management: Docker Swarm secrets, Kubernetes secrets, or cloud provider (AWS Secrets Manager)
- TLS termination at load balancer/reverse proxy (Nginx or cloud ALB)
- Accessible at `https://travelguia.example.com`

**Staging (optional post-MVP):**
- Mirrors production config with non-production data
- Used for pre-release testing, client demos

### Environment Configuration

**Configuration strategy:**
- All environment-specific values in environment variables (12-factor app)
- Config schema validated at startup (fail fast if missing `DATABASE_URL`)
- Secrets never committed: `.env` in `.gitignore`, `.env.example` provides template

**Secret rotation:**
- JWT secret rotation: Change `JWT_SECRET`, invalidate all existing tokens (require re-login)
- Database password rotation: Update `DATABASE_URL`, restart backend service
- API keys (future): Store encrypted in DB, rotate per-partner with grace period

### Deployment Strategy

**Container build:**
1. Backend: Multi-stage Dockerfile (build → production image with only runtime deps)
2. Frontend: Build static assets, serve via Nginx in production container or CDN
3. Tag images with git commit SHA for traceability

**Deployment flow:**
```bash
# Build images
docker build -t travelguia-backend:$SHA ./backend
docker build -t travelguia-frontend:$SHA ./frontend

# Push to registry (Docker Hub, AWS ECR, GitHub Container Registry)
docker push travelguia-backend:$SHA
docker push travelguia-frontend:$SHA

# Deploy to server (Docker Swarm, Kubernetes, or simple docker-compose)
ssh production-server "docker-compose pull && docker-compose up -d"
```

**Zero-downtime deployment:**
- Rolling updates: Start new container before stopping old (orchestrator manages)
- Health checks: `/api/v1/health` endpoint returns 200 when DB connected
- Database migrations run before container starts (Prisma migrate deploy in entrypoint script)

### Logging & Monitoring

**Logging:**
- Backend: Winston JSON logs to stdout (Docker captures)
- Frontend: Browser errors sent to backend `/api/v1/errors` endpoint (batched, sampled)
- Log aggregation: Collect stdout from containers → centralized log store (ELK stack, cloud logging)
- Retention: 30 days for production logs, 7 days for dev

**Monitoring metrics:**
- **Application metrics**: Request latency (p50, p95, p99), error rate (5xx responses), throughput (req/s)
- **System metrics**: CPU/memory per container, database connections, disk I/O
- **Business metrics**: Daily active users, searches per day, reviews submitted
- **Alerting**: p95 latency >500ms, error rate >1%, database connection pool exhausted

**Tools (post-MVP, for now: console logs + basic health checks):**
- Prometheus + Grafana for metrics visualization
- Sentry for error tracking (frontend + backend)
- Uptime monitoring: Pingdom or UptimeRobot for `/health` endpoint

## 7) Testing and Quality Gates

### Testing Strategy

**Backend unit tests:**
- **What to test**: Business logic functions (review eligibility, search ranking algorithm), validation schemas, auth middleware
- **Coverage target**: >80% for services and models, >60% overall
- **Tools**: Jest (test runner), Supertest (HTTP assertions), Prisma test client (in-memory SQLite)
- **Example**: `reviewService.canEdit(review, user)` returns false after 24hrs per FR-019a

**Frontend unit tests:**
- **What to test**: React components (render, user interactions), utility functions (date formatting, distance calculation)
- **Coverage target**: >70% for components, >90% for utilities
- **Tools**: Vitest (Vite-native test runner), React Testing Library, MSW (mock API responses)
- **Example**: `<ReviewForm />` shows "Edit" button only within 24hrs of creation

**Integration tests:**
- **What to test**: API endpoint contracts (request/response shape), database queries (geospatial accuracy), authentication flow
- **Tools**: Jest + Supertest for backend, Playwright for frontend E2E
- **Example**: `POST /api/v1/reviews` with invalid rating (6) returns 400 with validation error

**End-to-end tests (critical flows):**
1. **Search flow**: Enter location → Apply filter → View results on map → Click experience → See details
2. **Auth flow**: Register → Verify email (skip in dev) → Login → View profile → Logout
3. **Review flow**: Login → View experience → Rate 4 stars → Submit review → See review in list → Edit review → Delete review
4. **Event calendar**: View calendar → Filter by location → Click event → Navigate to linked experience
5. **Favorites flow**: Login → Search experience → Add to favorites → View favorites list → Remove favorite

**Tools**: Playwright (headless browser, mobile viewport testing, parallel execution)

### Running Tests

**Local development:**
```bash
# Backend tests
cd backend && npm test               # Run all tests
npm run test:watch                  # Watch mode for TDD
npm run test:coverage               # Generate coverage report

# Frontend tests
cd frontend && npm test             # Vitest unit tests
npm run test:e2e                    # Playwright E2E (requires backend running)
```

**CI Pipeline (GitHub Actions example):**
```yaml
name: Test
on: [push, pull_request]
jobs:
  backend:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgis/postgis:16-3.4
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npx prisma migrate deploy
      - run: npm test

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npm test

  e2e:
    needs: [backend, frontend]
    runs-on: ubuntu-latest
    steps:
      - run: docker-compose up -d
      - run: npx playwright test
```

**Quality gates (aligned with constitution):**
- All tests pass before merge to main
- Coverage thresholds met (fail if regression)
- Linter passes (ESLint for code style, Prettier for formatting)
- Security scan passes (npm audit, Snyk for dependencies)
- Constitution check: Mobile-first design validated (Lighthouse mobile score >90), Security by Design (no hardcoded secrets in code)

## 8) Risks, Trade-offs, and Future Extensions

### Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Third-party map API costs** | OSM/Nominatim rate limits or costs if self-hosting | Use Nominatim API with caching (5min), fallback to manual location entry; consider Mapbox free tier (50K requests/month) if needed |
| **PostgreSQL performance at scale** | Slow geo queries with >10K experiences | Add PostGIS spatial indexes (GiST), materialized views for popular searches, consider read replicas post-1K users |
| **Mobile performance on slow networks** | 3G users exceed 3-second load time (SC-005) | Aggressive code splitting, image lazy loading, Cloudflare CDN for static assets, service worker caching |
| **Review spam/abuse** | Fake reviews damage trust | Rate limiting (5 reviews/hr), CAPTCHA on review submission (post-MVP), manual moderation queue for flagged content |
| **JWT token theft** | XSS attack steals token from localStorage | Store JWT in httpOnly cookies (prevents JS access), implement CSRF protection, short token expiry (24hrs) with refresh tokens |
| **Lack of TypeScript** | Runtime errors from API contract mismatches | Add TypeScript to backend (phase 2), use Prisma generated types, consider tRPC for end-to-end type safety |
| **Admin panel complexity** | No UI for admins to approve organizers, curate experiences | Build minimal admin routes first (`/admin/organizers`, `/admin/experiences`), use existing auth/RBAC, defer rich dashboard to post-MVP |
| **Database migration failures in production** | Schema change breaks deployed app | Test migrations in staging first, backup database before deploy, implement migration rollback scripts, use Prisma shadow database for validation |

### Future Extensions

**1. Partner API with rate limiting**
- Expose read-only API for tourism boards, travel agencies to fetch experiences
- API key authentication (already designed in section 3)
- Rate limiting per key (Redis-backed token bucket)
- OpenAPI docs auto-generated from Express routes (swagger-jsdoc)

**2. Native mobile apps (iOS/Android)**
- React Native app consumes same REST API
- JWT auth already stateless, no backend changes needed
- Shared UI components between web and native (React Native Web)
- Push notifications for event reminders, favorited experience updates

**3. AI-powered recommendation engine (Constitution Principle VI)**
- **Event stream infrastructure**: User interaction events (views, ratings, favorites, searches) published to Kafka/RabbitMQ for AI consumption
- Separate microservice consumes events for training
- Collaborative filtering (users who liked X also liked Y)
- Content-based filtering (sustainability preferences, difficulty level)
- Embeddings stored in vector database (Pinecone, Weaviate)
- Recommendations API endpoint: `GET /api/v1/recommendations?user=:id`
- **Privacy requirement**: All training data anonymized, no PII in event streams per constitution

**4. Advanced analytics dashboard**
- Admin-only dashboard showing metrics: popular experiences, user growth, review sentiment
- Charts: experiences by category, ratings distribution, geographic heatmap
- Tools: Chart.js or Recharts for visualizations, backend aggregation queries
- Real-time updates via WebSocket (future: Socket.io)

**5. Data retention automation (GDPR compliance per FR-034)**
- **Cron job**: Daily task to hard-delete soft-deleted reviews where `deletedAt < NOW() - INTERVAL '90 days'`
- User data export endpoint: `GET /api/v1/users/me/export` returns JSON with all user data (GDPR right to data portability)
- User account deletion: `DELETE /api/v1/users/me` triggers cascade deletion of reviews, favorites, visit history (GDPR right to erasure)
- Audit log retention: 1 year for security logs, then archive to cold storage

**6. Richer social features**
- User profiles with bio, badges (e.g., "Expert Hiker" for 50+ reviews)
- Follow other users, see their recent reviews in feed
- User-to-user messaging (DM about experiences, per constitution future roadmap)
- Trip planning: Create multi-day itineraries combining experiences

---

## Technical Context

**Language/Version**: Node.js 20 LTS (backend), JavaScript/React 18.x (frontend)
**Primary Dependencies**: Express.js 4.x, Prisma 5.x, React 18.x, Tailwind CSS 3.x, Leaflet.js
**Storage**: PostgreSQL 16 + PostGIS 3.4 extension
**Testing**: Jest (backend), Vitest (frontend), Playwright (E2E)
**Target Platform**: Linux containers (Docker), web browsers (Chrome/Safari/Firefox mobile + desktop)
**Project Type**: Web application (backend + frontend separation)
**Performance Goals**: <3s load time on 4G, 1000 concurrent users, <500ms API response p95
**Constraints**: Admin-curated content only (MVP), no offline mode (future PWA), Spanish-speaking regions initial focus
**Scale/Scope**: 100-500 experiences at launch, 1K-5K registered users first 6 months, 10K+ experiences long-term

## Constitution Check

**✅ I. Mobile-First Design**
- Tailwind mobile-first breakpoints
- Touch targets 44x44px minimum
- Responsive images, lazy loading
- Mobile performance: <3s load, code splitting
- Touch gestures for map/carousels

**✅ II. Security by Design**
- No hardcoded secrets (env vars only)
- Bcrypt password hashing
- JWT with short expiry
- Input validation (Joi schemas)
- PII encryption, location scrubbing from logs
- HTTPS required, helmet security headers
- Rate limiting on review submission

**✅ III. Planning Before Implementation**
- This plan documents all technical decisions
- Research phase (Phase 0) resolves unknowns
- Contracts generated before coding (Phase 1)
- Complexity justified (see Risks section)

**✅ IV. Backend/Frontend Separation**
- REST API with versioning (`/api/v1/*`)
- JWT stateless auth (no session coupling)
- API contracts in OpenAPI format (Phase 1)
- Frontend consumes API only, no direct DB access

**✅ V. Observability & Metrics Foundation**
- Winston structured JSON logging
- Correlation IDs per request
- PII scrubbed from logs
- Health check endpoint
- Basic metrics (latency, errors, throughput)

**✅ VI. AI-Ready Architecture**
- User interactions logged (views, ratings, favorites)
- JSONB columns for flexible metadata
- Events table supports future event stream
- Recommendation engine designed as separate service

**✅ VII. Simplicity & Progressive Enhancement**
- Proven stack (Node.js, React, PostgreSQL)
- No premature optimization (Redis deferred)
- YAGNI: Offline mode, native apps, advanced analytics post-MVP
- Complexity justified: PostGIS for geo queries essential, not speculative

**No violations.** Plan aligns with all 7 constitutional principles.

## Project Structure

### Documentation (this feature)

```text
specs/001-mvp-core/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 research findings (generated next)
├── data-model.md        # Phase 1 detailed data model (generated next)
├── quickstart.md        # Phase 1 setup guide (generated next)
├── contracts/           # Phase 1 API contracts (generated next)
│   ├── openapi.yaml
│   └── schemas/
└── checklists/
    └── requirements.md  # Spec validation (already exists)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/          # Prisma schema, generated types
│   ├── services/        # Business logic (review validation, search ranking)
│   ├── api/
│   │   ├── routes/      # Express routers per resource
│   │   ├── middleware/  # Auth, validation, logging
│   │   └── controllers/ # Request handlers
│   ├── utils/           # Helpers (logger, crypto)
│   └── server.ts        # App entry point
├── prisma/
│   ├── schema.prisma    # Data model definition
│   └── migrations/      # Schema version history
├── tests/
│   ├── unit/            # Jest unit tests
│   ├── integration/     # API contract tests
│   └── fixtures/        # Test data
├── Dockerfile
├── package.json
└── .env.example

frontend/
├── src/
│   ├── components/      # Reusable UI (ExperienceCard, ReviewForm)
│   ├── pages/           # Route components (Home, Search, Detail, Profile)
│   ├── services/        # API client (axios), auth logic
│   ├── hooks/           # Custom React hooks (useAuth, useGeolocation)
│   ├── utils/           # Helpers (date format, distance calc)
│   └── App.tsx          # Root component, routing
├── public/              # Static assets
├── tests/
│   ├── unit/            # Vitest component tests
│   └── e2e/             # Playwright browser tests
├── Dockerfile
├── package.json
└── vite.config.ts

docker-compose.yml       # Local dev environment
.github/workflows/       # CI/CD pipelines
docs/
└── security/            # Security guidelines (already exists)
```

**Structure Decision**: Option 2 (Web application) selected. Clear backend/frontend separation aligns with constitution principle IV and enables independent scaling. Backend handles all business logic and data persistence; frontend focuses on mobile-first UI/UX.

## Complexity Tracking

No constitutional violations requiring justification. All choices prioritize simplicity and proven technologies per Principle VII.
