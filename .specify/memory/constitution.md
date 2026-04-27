<!--
SYNC IMPACT REPORT:
Version: 1.0.0 → 1.1.0
Change Type: MINOR (restructured sections, expanded clarity, no principle changes)
Modified Principles:
  - II. Security by Design - Expanded with travelguia-specific applications
Added Sections:
  - Project Vision and Target Users
  - The travelguia Nature Travel App
  - Non-goals
Removed Sections: N/A
Templates Status:
  ✅ plan-template.md - Constitution Check section remains compatible
  ✅ spec-template.md - Requirements structure remains aligned
  ✅ tasks-template.md - Task categorization remains aligned
Follow-up TODOs: None
-->

# TravelGuia Constitution

## Project Vision and Target Users

**travelguia** is a mobile-first nature travel app connecting users with outdoor experiences.

**Target users**:
- Nature enthusiasts seeking hiking routes, wildlife events, outdoor activities
- Travelers discovering eco-friendly destinations and nature guides
- Communities sharing experiences, photos, and ratings
- Future: Users receiving AI-powered personalized recommendations

**Core value**: Trust through security, simplicity, and mobile-optimized design.

## The travelguia Nature Travel App

**What users do**:
- Discover experiences (routes, events, locations, guides)
- Share their own experiences with photos and descriptions
- Rate and comment on experiences
- View experiences on an interactive map
- Browse events and reservations in a calendar
- Receive future personalized recommendations based on interests

**Key components**:
- Onboarding flow
- Login and authentication
- Home feed
- Interactive map with location markers
- Calendar view for events
- Messaging between users and guides
- User and guide profiles
- Future: AI-powered recommendation engine

**Architecture foundation**:
- Backend: API-first (REST or GraphQL)
- Frontend: Mobile-first web, iOS, and/or Android
- Data: Users, experiences, locations, events, ratings, interactions
- Observability: Structured logging, metrics, correlation tracking
- AI preparation: Event streams, user behavior data, embeddings support

## Non-goals

**We explicitly avoid**:
- Desktop-first design (mobile is primary)
- Tight coupling to proprietary cloud platforms
- Insecure shortcuts (security is non-negotiable)
- Speculative features without validated user needs
- Complex architectures before demonstrating necessity
- Hardcoded credentials or anti-patterns in examples
- Storing PII in logs or unencrypted storage

## Core Principles

### I. Mobile-First Design

User-facing features MUST prioritize mobile:
- Responsive design is baseline, not optional
- Mobile performance targets are primary constraints
- Desktop/web derives from mobile design
- Touch, screen size, network conditions drive UX

**Why**: Nature travelers discover routes and events on-the-go.

### II. Security by Design (NON-NEGOTIABLE)

Every design decision MUST comply with:
- **`docs/security/security_guidelines.md`** (base principles)
- **`docs/security/security_decisions.md`** (architecture decisions, Security ADRs)

**Mandatory rules for travelguia**:
- **No hardcoded secrets**: Environment variables or secure vaults only
- **Minimum privilege**: API keys, service accounts, user roles get minimum permissions
- **Input validation**: Client, API, domain layers validate all inputs
- **Fail-safe errors**: Deny access when uncertain, log securely
- **PII protection**:
  - User emails, locations, activity data encrypted at rest and in transit
  - Location data scrubbed from logs
  - User preferences and behavior data anonymized for AI training
- **Anti-patterns forbidden**: Insecure examples MUST be marked `ANTI-PATTERN` with secure alternative
- **Security ADRs**: Document all auth, authorization, encryption, PII decisions in `docs/security/security_decisions.md`

**travelguia-specific applications**:
- User location data requires explicit consent and encryption
- Map markers: don't expose exact user home locations
- Guide-user messaging: sanitize inputs, prevent injection attacks
- Event bookings: validate payment flows, log transactions securely
- Rating system: prevent abuse, rate limiting on API endpoints
- Future AI recommendations: anonymize training data, no PII leakage

**Why**: Location-based apps handling user travel data cannot compromise on security.

### III. Planning Before Implementation

No significant code without documented design:
- Architectural changes require plan in `docs/` or `specs/*/`
- SpecKit workflow: `constitution → specify → plan → tasks → implement`
- Show diffs and rationale for structural changes
- Document stack proposals with pros/cons before adoption

**Why**: Prevents technical debt, enables agent/team handoff.

### IV. Backend/Frontend Separation

Clear separation enforces maintainability:
- **Backend**: APIs, business logic, data persistence
- **Frontend**: Presentation, client state, user interactions
- APIs versioned and documented in `specs/*/contracts/`
- No direct database access from frontend
- Auth handled by backend; frontend stores opaque tokens only

**Why**: Enables multi-platform clients (web, iOS, Android), independent scaling.

### V. Observability & Metrics Foundation

Observable from day one:
- Structured logging (JSON preferred)
- **No PII in logs**: Scrub emails, locations, user IDs
- Basic metrics: request counts, latencies, errors
- Health check endpoints for all services
- Correlation IDs for tracing

**Why**: Future AI/ML and operational reliability depend on telemetry.

### VI. AI-Ready Architecture

Data models support future ML recommendations:
- User interactions (views, ratings, bookings) emit events or queryable
- Schema supports preferences, behavior history, embeddings
- Recommendation engine as separate service consuming events
- No tight coupling between core features and AI components

**Why**: Personalized recommendations are roadmap goal; retrofitting is costly.

### VII. Simplicity & Progressive Enhancement

Start simple, justify complexity:
- YAGNI (You Aren't Gonna Need It)
- Prefer proven technologies over experiments
- Complexity violations documented in plan `Complexity Tracking`
- Each user story independently testable and deployable

**Why**: Reduces cognitive load, accelerates iteration.

## Development Workflow

SpecKit pipeline for all features:
1. **Constitution Check**: Verify alignment
2. **Specification** (`/speckit.specify`): User stories, requirements, success criteria
3. **Planning** (`/speckit.plan`): Technical design, architecture, contracts
4. **Tasks** (`/speckit.tasks`): Dependency-ordered steps
5. **Implementation** (`/speckit.implement` or manual): Execute with traceability

## Quality Gates

Before merging:
- [ ] Constitution principles verified (especially Security by Design)
- [ ] User stories independently testable
- [ ] API contracts in `specs/*/contracts/`
- [ ] No hardcoded secrets or security anti-patterns
- [ ] Mobile-first design validated on target devices
- [ ] Logging has correlation IDs, no PII
- [ ] Complexity justified in plan

## Governance

Constitution supersedes all practices.

**Amendments require**:
1. Documented proposal with rationale
2. Approval by maintainers
3. Version increment:
   - **MAJOR**: Backward-incompatible governance changes
   - **MINOR**: New principles or material expansions
   - **PATCH**: Clarifications, wording fixes
4. Sync Impact Report updating templates

**Compliance**:
- All PRs verify constitutional compliance
- Agents follow runtime guidance: `AGENTS.md`, `CLAUDE.md`

**Version**: 1.1.0 | **Ratified**: 2025-11-18 | **Last Amended**: 2025-11-18
