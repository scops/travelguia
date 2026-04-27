# CLAUDE / CODEX OPERATING MANUAL

## Contexto

Repositorio: App de viajes de naturaleza.
Componentes clave: onboarding, login, home, mapa, calendario, mensajería, perfiles.
Diseño: mobile-first.

## Principios de trabajo

1. **No fijar stack todavía.**
   - Primero requisitos → luego propuesta de stacks → luego decisión documentada.

2. **Todo cambio estructural con plan.**
   - Antes de generar muchos archivos: `docs/architecture-plan.md`.

3. **Differences-first.**
   - Siempre mostrar diff y motivo.

4. **Documentación mínima.**
   - Actualizar README o docs cuando algo cambia.

5. **Seguridad desde el inicio.**
   - Nunca exponer datos sensibles.
   - Cumplir `docs/security/security_guidelines.md`.

## Inicialización del agente en este repo

1. Leer `AGENTS.md` y `CLAUDE.md` al abrir el agente.
2. Resumir internamente reglas.
3. Usar SpecKit (`/speckit.*`) para cualquier planificación.
4. No usar `/init` hasta que exista código suficiente.

## Uso con SpecKit

- `/speckit.constitution`
- `/speckit.specify`
- `/speckit.plan`
- `/speckit.tasks`
- `/speckit.implement`

## Integración con Serena MCP

- Serena indexará código + docs de seguridad.
- Escribir commits pensando en trazabilidad futura.
- Playwright MCP se usará para E2E.

## Active Technologies
- Node.js 20 LTS (backend), JavaScript/React 18.x (frontend) + Express.js 4.x, Prisma 5.x, React 18.x, Tailwind CSS 3.x, Leaflet.js (001-mvp-core)
- PostgreSQL 16 + PostGIS 3.4 extension (001-mvp-core)

## Recent Changes
- 001-mvp-core: Added Node.js 20 LTS (backend), JavaScript/React 18.x (frontend) + Express.js 4.x, Prisma 5.x, React 18.x, Tailwind CSS 3.x, Leaflet.js
