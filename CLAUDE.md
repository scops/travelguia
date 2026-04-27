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

## Entorno de curso (Codespaces)

Cuando este repo se usa como template del curso de IA + agentes (módulo 3):

- El entorno se levanta con `.devcontainer/devcontainer.json` en GitHub Codespaces.
- **Los MCPs están DESACTIVADOS en Codespaces a propósito.** No proponer ni invocar `mcp__*`, ni Serena, ni Playwright MCP, ni Chrome DevTools MCP en ese entorno.
- Stack del curso: Python 3.11 + SDK Anthropic puro (sin LangChain). Node LTS solo para el CLI de Claude Code.
- La `ANTHROPIC_API_KEY` la aporta cada alumno (ver `SETUP-CODESPACES.md`).

## Active Technologies
- Node.js 20 LTS (backend), JavaScript/React 18.x (frontend) + Express.js 4.x, Prisma 5.x, React 18.x, Tailwind CSS 3.x, Leaflet.js (001-mvp-core)
- PostgreSQL 16 + PostGIS 3.4 extension (001-mvp-core)

## Recent Changes
- 001-mvp-core: Added Node.js 20 LTS (backend), JavaScript/React 18.x (frontend) + Express.js 4.x, Prisma 5.x, React 18.x, Tailwind CSS 3.x, Leaflet.js
