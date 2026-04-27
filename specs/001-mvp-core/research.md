# Research: travelguia MVP Technical Stack

**Date**: 2025-11-18
**Feature**: travelguia MVP - mobile-first nature travel app
**Purpose**: Document research findings that informed technology stack choices in plan.md

## Overview

This document captures research findings for technical decisions made during planning phase. All decisions prioritize:
- Mobile-first performance
- Security by Design principles
- Small team maintainability
- Container-based development
- Proven, well-documented technologies

## Backend Technology Research

### Decision 1: Node.js 20 LTS vs Python vs Go

**Options evaluated:**

| Technology | Pros | Cons |
|------------|------|------|
| **Node.js 20 LTS** | Async I/O for API workloads, JSON-native (ideal for geo data), vast npm ecosystem, TypeScript support, single language with React frontend | Callback/promise complexity for junior devs, CPU-bound tasks slower than Go |
| **Python 3.11 + FastAPI** | Excellent geo libraries (GeoPandas, Shapely), strong data science ecosystem for future AI, type hints with Pydantic, familiar for data teams | Slower than Node.js for async I/O, GIL limits concurrency, smaller async ecosystem |
| **Go 1.21** | Excellent concurrency, fast compilation, low memory footprint, strong standard library | Steeper learning curve, smaller web framework ecosystem, verbose error handling |

**Decision**: Node.js 20 LTS

**Rationale**:
- Geospatial data (coordinates, polygons) is JSON-heavy; Node.js native JSON handling eliminates serialization overhead
- React frontend shares JavaScript/TypeScript, reducing context-switching for small team
- Prisma ORM provides type safety comparable to FastAPI/Pydantic
- Async/await simplifies concurrent API requests (e.g., geocoding + database query in parallel)
- PostGIS handles heavy geo computations; Node.js only orchestrates queries
- Container images smaller than Python (Node.js Alpine ~50MB vs Python ~100MB)

**Alternatives considered**:
- **FastAPI rejected**: Would require Python backend + JavaScript frontend, splitting team expertise
- **Go rejected**: Overkill for CRUD API; best for high-throughput services (>10K req/s), MVP targets 1K concurrent users

---

### Decision 2: Express.js vs Fastify vs NestJS

**Options evaluated:**

| Framework | Pros | Cons |
|-----------|------|------|
| **Express.js 4.x** | Battle-tested (15+ years), vast middleware ecosystem, minimal learning curve, extensive documentation | Older callback-based API, less performant than Fastify, no built-in TypeScript support |
| **Fastify 4.x** | 2x faster than Express, native TypeScript support, built-in schema validation, modern async/await | Smaller ecosystem, fewer third-party middlewares, steeper learning for Express veterans |
| **NestJS 10.x** | Full-featured (DI, decorators, modules), excellent TypeScript integration, opinionated structure | Over-engineered for MVP, steeper learning curve, adds abstraction layers, larger bundle size |

**Decision**: Express.js 4.x

**Rationale**:
- Small team benefits from extensive documentation and Stack Overflow answers
- Middleware ecosystem critical: passport-jwt (auth), helmet (security), express-validator (sanitization)
- Performance差 negligible for MVP (<1K concurrent users); Fastify advantage appears at >5K req/s
- TypeScript can be added incrementally with @types/express
- Constitutional principle VII (Simplicity): Choose proven over cutting-edge

**Alternatives considered**:
- **Fastify rejected**: Performance gain not needed for MVP scale; ecosystem trade-off not justified
- **NestJS rejected**: Complexity violates YAGNI; microservices features (DI, modules) unnecessary for monolithic MVP

---

### Decision 3: Prisma vs TypeORM vs Sequelize

**Options evaluated:**

| ORM | Pros | Cons |
|-----|------|------|
| **Prisma 5.x** | Type-safe generated client, declarative schema, migration management, prevents SQL injection by design, PostGIS support | Relatively new (2019), smaller community than Sequelize, limited raw SQL support |
| **TypeORM 0.3.x** | Active Record + Data Mapper patterns, TypeScript-first, decorator-based, supports multiple databases | Complex configuration, migrations error-prone, less intuitive than Prisma schema |
| **Sequelize 6.x** | Mature (10+ years), large community, extensive docs | JavaScript-first (TypeScript support bolted on), verbose model definitions, no compile-time type safety |

**Decision**: Prisma 5.x

**Rationale**:
- Prisma schema language (`schema.prisma`) is self-documenting and git-friendly
- Auto-generated types eliminate runtime type errors (e.g., typo in `user.emial` caught at compile time)
- `prisma migrate dev` workflow prevents migration conflicts common with TypeORM
- PostGIS geography/geometry types supported via `Unsupported` type (sufficient for MVP)
- Security: Parameterized queries by default, no string concatenation vulnerabilities
- Constitutional principle II (Security by Design): Type safety reduces attack surface

**Alternatives considered**:
- **TypeORM rejected**: Migration complexity and decorator syntax add cognitive load; Prisma schema simpler
- **Sequelize rejected**: Lack of compile-time type safety violates Security by Design (runtime errors in production)

---

## Frontend Technology Research

### Decision 4: React vs Vue vs Svelte

**Options evaluated:**

| Framework | Pros | Cons |
|-----------|------|------|
| **React 18.x** | Largest ecosystem, extensive mobile-first libraries (Tailwind, Leaflet React), hooks simplify state, strong TypeScript support | JSX learning curve, requires additional state management, larger bundle than Svelte |
| **Vue 3.x** | Easier learning curve, Composition API similar to React hooks, built-in state management (Pinia), smaller bundle | Smaller ecosystem than React, fewer geospatial libraries, less TypeScript support |
| **Svelte 4.x** | No virtual DOM (faster), smallest bundle size, built-in animations, simplest syntax | Smallest ecosystem, fewer third-party components, limited mobile map libraries |

**Decision**: React 18.x

**Rationale**:
- react-leaflet provides React bindings for Leaflet maps (critical for geo features)
- TanStack Query (React Query) solves server state caching problem elegantly (5min cache aligns with spec)
- Tailwind CSS has best React integration (JIT mode, purge unused styles automatically)
- Largest pool of mobile-first component libraries (React Native Web enables future native apps)
- Hooks (useState, useEffect, custom hooks like useGeolocation) simplify mobile-responsive logic
- Constitutional principle I (Mobile-First): React ecosystem strongest for mobile web

**Alternatives considered**:
- **Vue rejected**: vue-leaflet less maintained than react-leaflet; smaller Tailwind community
- **Svelte rejected**: svelte-leaflet experimental; bundle size advantage negligible with code splitting

---

### Decision 5: Tailwind CSS vs Material-UI vs Chakra UI

**Options evaluated:**

| UI Framework | Pros | Cons |
|--------------|------|------|
| **Tailwind CSS 3.x** | Utility-first (mobile-first by design), small bundle with PurgeCSS, no JS runtime, accessibility utilities built-in | Verbose className strings, requires learning utility classes |
| **Material-UI (MUI) 5.x** | Pre-built components, Google Material Design, theming system, comprehensive docs | Large bundle size (~300KB), opinionated design, harder to customize for brand |
| **Chakra UI 2.x** | Accessible by default, composable components, dark mode built-in, smaller than MUI | Smaller ecosystem than MUI, fewer pre-built complex components |

**Decision**: Tailwind CSS 3.x

**Rationale**:
- Mobile-first breakpoints baked into utilities (`sm:`, `md:`, `lg:` prefix system)
- Dead code elimination via PurgeCSS: Only used utilities included in bundle (10-20KB vs MUI 300KB)
- No component lock-in; easy to customize designs per brand guidelines
- Accessibility: `focus:ring`, `sr-only`, `aria-*` utilities encourage a11y best practices
- Performance: No JavaScript runtime; pure CSS loaded once and cached
- Constitutional principle I (Mobile-First): Utilities designed for responsive design from ground up

**Alternatives considered**:
- **MUI rejected**: Bundle size violates mobile performance targets (<3s load on 4G)
- **Chakra rejected**: Pre-built components add unnecessary abstraction; Tailwind utilities sufficient for custom design

---

## Database & Storage Research

### Decision 6: PostgreSQL vs MongoDB vs MySQL

**Options evaluated:**

| Database | Pros | Cons |
|----------|------|------|
| **PostgreSQL 16 + PostGIS** | PostGIS for geospatial queries, JSONB for flexible schemas, full-text search, row-level security, ACID compliance | Heavier than MySQL, requires PostGIS extension setup |
| **MongoDB 7.x** | Native GeoJSON support, flexible schema (no migrations), horizontal scaling | No transactions (MongoDB transactions complex), harder to enforce referential integrity, weaker query planner |
| **MySQL 8.x** | Lightweight, simpler than PostgreSQL, good spatial support | Spatial functions less mature than PostGIS, no JSONB (JSON column less performant), weaker full-text search |

**Decision**: PostgreSQL 16 + PostGIS 3.4

**Rationale**:
- PostGIS `ST_DWithin(geography, point, distance)` query finds experiences within radius efficiently (GiST index)
- JSONB column for `sustainability_data` allows flexible metadata without schema migrations (eco-certifications vary by region)
- Full-text search on `experiences.name || description` with relevance ranking (per clarifications)
- Row-level security policies enforce PII protection (users can only see own email)
- ACID transactions critical for review integrity (prevent rating without review text)
- Proven at scale: 1K concurrent users well within PostgreSQL capacity with connection pooling
- Constitutional principle II (Security by Design): Row-level security aligns with PII protection requirements

**Alternatives considered**:
- **MongoDB rejected**: Lack of foreign key constraints risks orphaned reviews; geospatial queries slower than PostGIS
- **MySQL rejected**: Spatial functions lack PostGIS maturity (e.g., no `ST_Buffer` for approximate location circles)

---

### Decision 7: Local Filesystem vs S3 vs Cloudinary

**Options evaluated:**

| Storage | Pros | Cons |
|---------|------|------|
| **Local Filesystem (MVP)** | Zero cost, simple Docker volume, no API integration | Not scalable (single server), manual backup required, no CDN |
| **AWS S3 + CloudFront** | Scalable, CDN built-in, 99.99% durability, versioning | Costs $0.023/GB storage + $0.09/GB transfer, requires AWS account setup |
| **Cloudinary** | Image optimization (WebP conversion, responsive sizes), transformation API, CDN | Costs $0.018/GB storage, vendor lock-in, overkill for admin-curated photos |

**Decision**: Local Filesystem for MVP, migration path to S3-compatible storage

**Rationale**:
- Admin-curated photos (not user-uploaded) means predictable storage needs (~1GB for 100 experiences)
- Local Docker volume sufficient for MVP development and testing
- Sharp library handles image optimization (resize, WebP conversion) before storage
- Migration path: Change upload destination in code from `./public/uploads` to S3 SDK call (single function)
- Constitutional principle VII (Simplicity): Defer S3 until storage becomes constraint (>1000 experiences)

**Production strategy**:
- Switch to S3-compatible object storage (AWS S3, DigitalOcean Spaces, MinIO) when:
  - Multiple backend instances need shared storage
  - CDN required for <3s load time globally (currently targeting Spanish-speaking regions only)

---

## Supporting Services Research

### Decision 8: OpenStreetMap vs Google Maps vs Mapbox

**Options evaluated:**

| Map Provider | Pros | Cons |
|--------------|------|------|
| **OpenStreetMap (Nominatim + Leaflet)** | Open-source (no API costs), no tracking (privacy), Leaflet.js mobile-optimized | Self-hosting Nominatim requires infrastructure, public API rate-limited (1 req/s) |
| **Google Maps Platform** | Best geocoding accuracy, extensive POI data, street view integration | Costs $7/1000 requests, tracking/cookies (privacy concerns), vendor lock-in |
| **Mapbox** | Beautiful maps, generous free tier (50K requests/month), geospatial APIs | Costs after free tier ($5/1000 requests), vendor lock-in, requires API key management |

**Decision**: OpenStreetMap (Nominatim) + Leaflet.js

**Rationale**:
- Zero API costs for MVP (public Nominatim API sufficient for <100 geocoding requests/day)
- Privacy-friendly: No user tracking, aligns with constitutional principle II (PII protection)
- Leaflet.js mobile touch controls (pinch-zoom, swipe) better than Google Maps JS API
- Nominatim covers Spanish-speaking regions well (strong OSM community in Spain, Latin America)
- Caching strategy: Geocode location once on experience creation, store coordinates in DB (no repeated API calls)

**Mitigation for rate limits**:
- Cache Nominatim responses for 5 minutes (aligns with spec edge cases)
- Fallback: Manual coordinate entry if geocoding fails
- Post-MVP: Self-host Nominatim if geocoding >1000 addresses/month

**Alternatives considered**:
- **Google Maps rejected**: Privacy concerns (cookies, tracking), costs prohibitive for MVP budget
- **Mapbox rejected**: Vendor lock-in, free tier insufficient if user growth exceeds projections (50K requests = 1666 searches/day)

---

### Decision 9: Nodemailer vs SendGrid SDK vs AWS SES

**Options evaluated:**

| Email Service | Pros | Cons |
|---------------|------|------|
| **Nodemailer + SMTP (SendGrid/Mailgun)** | Provider-agnostic (swap SMTP config), no SDK lock-in, supports TLS | Requires SMTP credentials, rate limiting by provider |
| **SendGrid SDK** | Official Node.js SDK, template management, analytics | Vendor lock-in (SDK specific to SendGrid), overkill for transactional emails |
| **AWS SES** | Cheapest ($0.10/1000 emails), integrates with AWS infrastructure | Requires AWS account, sandbox mode until approval, vendor lock-in |

**Decision**: Nodemailer + SMTP (SendGrid/Mailgun interchangeable)

**Rationale**:
- Provider-agnostic: Change `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` env vars to switch providers
- TLS support ensures email security (passwords, verification links encrypted in transit)
- Sufficient for MVP transactional emails: password reset, email verification, event notifications
- SendGrid free tier: 100 emails/day (sufficient for <50 users/day registrations)
- Constitutional principle VII (Simplicity): Avoid SDK lock-in when SMTP standard works

**Migration path**:
- Switch to SendGrid SDK or AWS SES SDK only if:
  - Need template management (post-MVP: HTML email templates)
  - Need email analytics (open rates, click rates)
  - Cost exceeds $20/month (at ~20K users)

---

## Testing Tools Research

### Decision 10: Jest vs Vitest vs Mocha

**Options evaluated:**

| Test Runner | Pros | Cons |
|-------------|------|------|
| **Jest (backend)** | De facto standard for Node.js, built-in mocking, coverage reports, parallel execution | Slower than Vitest, configuration complexity for ES modules |
| **Vitest (frontend)** | Vite-native (instant HMR), Jest-compatible API, faster than Jest, ESM support | Newer (2021), smaller community than Jest |
| **Mocha + Chai** | Flexible (BYO assertion library), mature, lightweight | Requires additional setup (assertions, coverage, mocking), slower than Jest |

**Decision**: Jest for backend, Vitest for frontend

**Rationale**:
- Jest industry standard for Express.js backends (Supertest integration for API testing)
- Vitest shares configuration with Vite (single `vite.config.ts`), eliminates dual setup
- Both use `expect()` syntax (team learns once, applies to both layers)
- Parallel test execution critical for CI/CD speed (Jest workers, Vitest threads)
- Coverage reports (Istanbul) built into both (enforces >80% backend, >70% frontend targets)

**Alternatives considered**:
- **Mocha rejected**: Additional setup (Chai, Sinon, nyc) adds cognitive load; Jest/Vitest batteries-included
- **Using Jest for both rejected**: Vitest faster for Vite projects (no transpilation step)

---

### Decision 11: Playwright vs Cypress vs Selenium

**Options evaluated:**

| E2E Tool | Pros | Cons |
|----------|------|------|
| **Playwright** | Multi-browser (Chrome, Firefox, Safari), mobile viewport emulation, parallel execution, auto-wait for elements | Newer (2020), smaller community than Cypress |
| **Cypress** | Excellent DX (time-travel debugger), automatic screenshots, fast feedback loop | Chromium-only (no Firefox/Safari), no true multi-tab support |
| **Selenium** | Mature, supports all browsers, language-agnostic | Slow, flaky tests (manual waits), complex setup, worse DX |

**Decision**: Playwright

**Rationale**:
- Mobile viewport testing critical for Mobile-First principle (test at 375px iPhone, 768px tablet, 1440px desktop)
- Multi-browser coverage ensures Safari (iOS) compatibility without physical device
- Auto-wait eliminates flaky tests (Playwright waits for elements to be actionable before clicking)
- Parallel test execution reduces CI time (run search flow + auth flow simultaneously)
- Headless mode for CI, headed mode for local debugging

**Alternatives considered**:
- **Cypress rejected**: Lack of Firefox/Safari support violates cross-browser testing requirement
- **Selenium rejected**: Flaky tests and slow execution violate CI/CD speed requirements

---

## Security Tools Research

### Decision 12: Helmet vs Lusca vs Custom Security Headers

**Options evaluated:**

| Security Middleware | Pros | Cons |
|---------------------|------|------|
| **Helmet** | 15 security headers by default, actively maintained, Express middleware, well-documented | Some headers unnecessary for APIs (CSP for HTML), opaque defaults |
| **Lusca** | PayPal-backed, CSRF protection included, customizable | Less maintained than Helmet, overlaps with Express defaults |
| **Custom headers** | Full control, minimal dependencies | Requires security expertise, easy to misconfigure |

**Decision**: Helmet

**Rationale**:
- `Strict-Transport-Security` enforces HTTPS (constitutional requirement)
- `X-Content-Type-Options: nosniff` prevents MIME sniffing attacks
- `X-Frame-Options: DENY` prevents clickjacking
- Disable `X-Powered-By` header (don't advertise Express/Node.js version)
- Constitutional principle II (Security by Design): Default-secure configuration reduces attack surface

**Configuration**:
```javascript
app.use(helmet({
  contentSecurityPolicy: false,  // API doesn't serve HTML
  crossOriginEmbedderPolicy: false  // Allow embedding maps
}));
```

---

## Research Summary

All technical decisions documented above inform the stack choices in `plan.md`. Key themes:

1. **Mobile-first alignment**: React, Tailwind, Leaflet, Playwright viewport testing
2. **Security by default**: Prisma (SQL injection prevention), Helmet (security headers), bcrypt (password hashing), JWT (stateless auth)
3. **Small team maintainability**: Express.js (extensive docs), Prisma (declarative schema), Nodemailer (provider-agnostic)
4. **Container-friendly**: Node.js Alpine images, PostgreSQL official images, single-command Docker Compose
5. **Proven technologies**: Avoided cutting-edge in favor of battle-tested (constitutional principle VII: Simplicity)

No decisions contradict constitutional principles. All choices prioritize security, mobile performance, and simplicity over novelty.
