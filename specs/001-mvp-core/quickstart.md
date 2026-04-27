# Quickstart Guide: travelguia MVP

**Purpose**: Get the development environment running locally in under 10 minutes.

**Prerequisites**:
- Docker 24+ and Docker Compose 2.x
- Node.js 20 LTS (for local tooling, not required if using Docker exclusively)
- Git
- 4GB RAM minimum, 8GB recommended

---

## 1) Clone and Setup

```bash
# Clone repository
git clone https://github.com/yourorg/travelguia.git
cd travelguia

# Create environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

---

## 2) Environment Configuration

### Backend Environment (`backend/.env`)

```bash
# Database connection (Docker Compose service name)
DATABASE_URL="postgresql://postgres:dev_password_change_in_prod@db:5432/travelguia_dev"

# JWT secret (generate with: openssl rand -base64 32)
JWT_SECRET="CHANGE_THIS_IN_PRODUCTION_use_openssl_rand"

# JWT expiration
JWT_EXPIRES_IN="7d"

# Node environment
NODE_ENV="development"

# Server port
PORT=3000

# CORS allowed origins (comma-separated)
CORS_ORIGINS="http://localhost:5173"

# Email configuration (Nodemailer SMTP)
SMTP_HOST="mailhog"  # Docker Compose service for local email testing
SMTP_PORT=1025
SMTP_USER=""
SMTP_PASSWORD=""
SMTP_FROM="noreply@travelguia.example"

# Upload directory (local filesystem for MVP)
UPLOAD_DIR="/app/uploads"

# Log level (error, warn, info, debug)
LOG_LEVEL="debug"
```

### Frontend Environment (`frontend/.env`)

```bash
# Backend API URL
VITE_API_URL="http://localhost:3000/api/v1"

# Map tile server (OpenStreetMap)
VITE_MAP_TILE_URL="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
VITE_MAP_ATTRIBUTION="© OpenStreetMap contributors"

# Default map center (Spain)
VITE_MAP_DEFAULT_LAT=40.416775
VITE_MAP_DEFAULT_LON=-3.703790
VITE_MAP_DEFAULT_ZOOM=6
```

---

## 3) Start Services with Docker Compose

```bash
# Start all services (database, backend, frontend, mailhog)
docker compose up -d

# Check service health
docker compose ps

# Expected output:
# NAME                   STATUS              PORTS
# travelguia-db-1        Up                  127.0.0.1:5432->5432/tcp
# travelguia-backend-1   Up                  0.0.0.0:3000->3000/tcp
# travelguia-frontend-1  Up                  0.0.0.0:5173->5173/tcp
# travelguia-mailhog-1   Up                  0.0.0.0:8025->8025/tcp
```

**Service URLs**:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api/v1
- MailHog (email testing): http://localhost:8025
- PostgreSQL: localhost:5432

---

## 4) Database Setup

The backend container automatically runs migrations on startup. If you need to manually trigger:

```bash
# Run Prisma migrations
docker compose exec backend npx prisma migrate dev --name init

# Generate Prisma client (auto-runs after migrate)
docker compose exec backend npx prisma generate

# Seed initial data (categories, admin user)
docker compose exec backend npm run seed
```

**Seed Data**:
- **Admin user**: `admin@travelguia.example` / password: `Admin123!` (change immediately)
- **Categories**: Hiking, Wildlife, Water Sports, Climbing

---

## 5) Verify Installation

### Check Backend Health

```bash
# Health check endpoint
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","database":"connected","timestamp":"2025-11-18T12:00:00.000Z"}
```

### Check Frontend

1. Open browser: http://localhost:5173
2. You should see the travelguia home page
3. Try searching for experiences (database empty initially, add via admin tools)

### Check Database Connection

```bash
# Connect to PostgreSQL
docker compose exec db psql -U postgres -d travelguia_dev

# List tables
\dt

# Expected output:
# users, locations, categories, experiences, reviews, comments, events, favorites, visit_history

# Check PostGIS extension
SELECT PostGIS_version();

# Exit psql
\q
```

---

## 6) Development Workflow

### Backend Development

```bash
# View backend logs
docker compose logs -f backend

# Run backend tests
docker compose exec backend npm test

# Run linter
docker compose exec backend npm run lint

# Access backend shell
docker compose exec backend sh
```

### Frontend Development

```bash
# View frontend logs
docker compose logs -f frontend

# Run frontend tests
docker compose exec frontend npm test

# Run linter
docker compose exec frontend npm run lint

# Build for production
docker compose exec frontend npm run build
```

### Database Operations

```bash
# Create new migration
docker compose exec backend npx prisma migrate dev --name add_new_feature

# Reset database (WARNING: deletes all data)
docker compose exec backend npx prisma migrate reset

# Open Prisma Studio (database GUI)
docker compose exec backend npx prisma studio
# Access at: http://localhost:5555
```

---

## 7) Stopping Services

```bash
# Stop services (preserves volumes)
docker compose stop

# Stop and remove containers (preserves volumes)
docker compose down

# Stop and remove everything including volumes (WARNING: deletes data)
docker compose down -v
```

---

## 8) Troubleshooting

### Backend won't start

**Problem**: Database connection refused

```bash
# Check database is running
docker compose ps db

# View database logs
docker compose logs db

# Restart database
docker compose restart db
```

**Problem**: Port 3000 already in use

```bash
# Find process using port
lsof -i :3000

# Kill process or change PORT in backend/.env
```

### Frontend won't start

**Problem**: Port 5173 already in use

```bash
# Change port in frontend/vite.config.ts:
server: { port: 5174 }

# Update VITE_API_URL in frontend/.env if needed
```

**Problem**: API requests fail with CORS error

```bash
# Check CORS_ORIGINS in backend/.env includes frontend URL
CORS_ORIGINS="http://localhost:5173"

# Restart backend
docker compose restart backend
```

### Database issues

**Problem**: Migration fails

```bash
# View detailed migration error
docker compose exec backend npx prisma migrate dev --create-only

# Reset database (WARNING: deletes data)
docker compose exec backend npx prisma migrate reset
```

**Problem**: PostGIS functions not available

```bash
# Connect to database
docker compose exec db psql -U postgres -d travelguia_dev

# Check PostGIS extension
SELECT * FROM pg_extension WHERE extname = 'postgis';

# If missing, enable manually
CREATE EXTENSION IF NOT EXISTS postgis;
```

---

## 9) Testing Email Flows

MailHog captures all outbound emails in development:

1. Trigger password reset or registration: http://localhost:5173/register
2. View captured email: http://localhost:8025
3. Click email link to test email-based flows

---

## 10) Next Steps

### Add Sample Data

```bash
# Use Prisma Studio to add experiences, locations, categories
docker compose exec backend npx prisma studio
# Navigate to http://localhost:5555

# Or use seed script (if implemented)
docker compose exec backend npm run seed:demo
```

### Run E2E Tests

```bash
# Install Playwright browsers (one-time)
npx playwright install

# Run E2E tests against local environment
npm run test:e2e

# Run tests in headed mode (see browser)
npm run test:e2e -- --headed
```

### Enable Hot Reload

Docker Compose volumes are configured for hot reload:

- **Backend**: Edit `backend/src/**/*.ts` → API auto-restarts (nodemon)
- **Frontend**: Edit `frontend/src/**/*.tsx` → Browser auto-refreshes (Vite HMR)

### Access API Documentation

```bash
# Serve OpenAPI spec with Swagger UI
docker run -p 8080:8080 \
  -e SWAGGER_JSON=/specs/openapi.yaml \
  -v $(pwd)/specs/001-mvp-core/contracts:/specs \
  swaggerapi/swagger-ui

# Open browser: http://localhost:8080
```

---

## 11) Architecture Overview

```
┌─────────────────────────────────────────┐
│  Browser (http://localhost:5173)       │
│  React + Vite + Tailwind                │
└──────────────┬──────────────────────────┘
               │ HTTP REST
               ↓
┌──────────────────────────────────────────┐
│  Backend API (http://localhost:3000)    │
│  Node.js + Express + Prisma             │
└──────────────┬────────────┬──────────────┘
               │            │
               ↓            ↓
       ┌───────────┐  ┌──────────────┐
       │PostgreSQL │  │  MailHog     │
       │  :5432    │  │  :8025       │
       │+ PostGIS  │  │(email test)  │
       └───────────┘  └──────────────┘
```

---

## 12) Configuration Reference

### Docker Compose Services

| Service    | Image                     | Ports | Purpose                          |
|------------|---------------------------|-------|----------------------------------|
| `backend`  | `node:20-alpine`          | 3000  | Express API server               |
| `frontend` | `node:20-alpine`          | 5173  | Vite dev server (React)          |
| `db`       | `postgis/postgis:16-3.4`  | 5432  | PostgreSQL + PostGIS database    |
| `mailhog`  | `mailhog/mailhog:latest`  | 8025  | Email testing (SMTP sink)        |

### Volume Mounts

| Volume         | Path in Container         | Purpose                    |
|----------------|---------------------------|----------------------------|
| `./backend`    | `/app`                    | Backend source (hot reload)|
| `./frontend`   | `/app`                    | Frontend source (hot reload)|
| `pgdata`       | `/var/lib/postgresql/data`| PostgreSQL persistent data |
| `uploads`      | `/app/uploads`            | User-uploaded files (MVP)  |

---

## 13) Security Checklist for Local Development

- [x] Database credentials use `dev_password_change_in_prod` (never commit production creds)
- [x] JWT_SECRET uses placeholder (generate real secret for production)
- [x] CORS restricted to `http://localhost:5173` (add production domain in prod)
- [x] SMTP uses MailHog (replace with real SMTP in production)
- [x] `.env` files in `.gitignore` (never commit secrets)
- [x] PostgreSQL port bound to 127.0.0.1 (localhost only, prevents external network access)

**Before deploying to production**, review `docs/security/security_guidelines.md` and `docs/security/security_decisions.md`.

---

## 14) Common Tasks

### Reset Database to Clean State

```bash
docker compose exec backend npx prisma migrate reset --skip-seed
docker compose exec backend npm run seed
```

### Update Dependencies

```bash
# Backend
docker compose exec backend npm update

# Frontend
docker compose exec frontend npm update

# Rebuild containers
docker compose build
```

### Run Linters and Formatters

```bash
# Backend (ESLint + Prettier)
docker compose exec backend npm run lint
docker compose exec backend npm run format

# Frontend (ESLint + Prettier)
docker compose exec frontend npm run lint
docker compose exec frontend npm run format
```

### Generate Prisma Client After Schema Changes

```bash
# Edit prisma/schema.prisma
docker compose exec backend npx prisma generate
docker compose restart backend
```

---

## 15) Production Deployment Preview

This quickstart uses Docker Compose for **local development only**. For production:

1. **Database**: Use managed PostgreSQL with PostGIS (AWS RDS, Azure Database, etc.)
2. **Backend**: Deploy Node.js container to ECS, Cloud Run, or Kubernetes
3. **Frontend**: Build static assets (`npm run build`) and deploy to CDN (Cloudflare, Vercel, S3+CloudFront)
4. **Environment**: Use secrets manager (AWS Secrets Manager, Vault) instead of `.env` files
5. **HTTPS**: Terminate TLS at load balancer (ALB, nginx, Cloudflare)
6. **Monitoring**: Add Prometheus + Grafana or cloud-native observability tools

See `docs/deployment/` (to be created in implementation phase) for production deployment guides.

---

## Support

**Issues**: https://github.com/yourorg/travelguia/issues

**Documentation**: See `specs/001-mvp-core/` for architecture decisions, API contracts, and data model.

**Constitution**: `.specify/memory/constitution.md` for project principles and security guidelines.
