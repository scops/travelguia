# App de viajes de naturaleza

Aplicación centrada en experiencias de naturaleza (rutas, eventos, guías, localizaciones) con:
- Compartición y valoración de experiencias.
- Visualización en mapa.
- Calendario de eventos.
- En el futuro, recomendaciones personalizadas mediante IA.

Esta app se desarrolla en modo *vibe coding* usando agentes (Claude/Codex) + SpecKit y sigue las normas de `docs/security/security_guidelines.md`.

---

## Puesta en marcha local

Sigue estas tareas en orden para levantar el entorno completo (frontend + backend + base de datos + MailHog) en menos de 10 minutos.

### 1. Requisitos previos

- Docker 24+ y Docker Compose 2.x
- Node.js 20 LTS (solo para tooling local; Docker cubre el resto)
- Git
- Al menos 4 GB de RAM libre (8 GB recomendado)

### 2. Clonar y preparar el repositorio

```bash
git clone https://github.com/yourorg/travelguia.git
cd travelguia
```

### 3. Crear archivos de entorno

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

- **No** subas `.env` al repositorio (`.gitignore` ya lo bloquea).
- Genera secretos con `openssl rand -base64 32` y rellena `JWT_SECRET` u otras claves siguiendo `docs/security/security_guidelines.md`.

### 4. Completar variables críticas

Revisa `backend/.env` y confirma:
- `DATABASE_URL` apunta al servicio `db` del `docker-compose`.
- `JWT_SECRET` y otros secretos usan valores fuertes y únicos.
- `CORS_ORIGINS` solo incluye hosts permitidos (por defecto `http://localhost:5173`).
- `OPENAI_API_KEY` tiene el token que te proporcione el cliente para generar el audio (no lo compartas en canales inseguros).
- `OPENAI_TTS_MODEL` y `OPENAI_TTS_VOICE` pueden quedarse con los valores por defecto (`gpt-4o-mini-tts` / `alloy`) salvo que el cliente indique otra voz.

En `frontend/.env`, ajusta `VITE_API_URL` si el backend corre en una URL distinta.

### 5. Levantar los servicios

```bash
docker compose up -d
docker compose ps
```

Debes ver los contenedores `backend`, `frontend`, `db` y `mailhog` en estado `Up`. La base de datos expone solo `127.0.0.1:5432` por el mandato de mínimo privilegio.

### 6. Ejecutar migraciones y seed (si es necesario)

La imagen del backend ejecuta migraciones al iniciar. Para forzarlas o aplicar seeds, usa:

```bash
docker compose exec backend npx prisma migrate dev --name init
docker compose exec backend npm run seed
```

### 7. Verificar que todo funciona

1. **Backend**: `curl http://localhost:3000/health` → debe devolver `{"status":"ok","database":"connected","timestamp":"..."}`.
2. **Frontend**: entra a `http://localhost:5173` y confirma que carga la página principal.
3. **MailHog**: abre `http://localhost:8025` para revisar correos salientes.
4. **Base de datos/PostGIS**:
   ```bash
   docker compose exec db psql -U postgres -d travelguia_dev -c "SELECT PostGIS_version();"
   ```

### 8. Flujo de desarrollo diario

- Logs: `docker compose logs -f backend` / `frontend`.
- Tests backend: `docker compose exec backend npm test`.
- Tests frontend: `docker compose exec frontend npm test`.
- Linters: `docker compose exec backend npm run lint` y `docker compose exec frontend npm run lint`.

### 9. Recordatorios de seguridad

- Mantén los secretos fuera del código y valida que existan al arrancar.
- No abras puertos adicionales en Docker sin justificarlo y documentarlo.
- Toda decisión que afecte autenticación/autorización debe registrarse en `docs/security/security_decisions.md`.

Con estos pasos tendrás el entorno listo para implementar las tareas del Sprint 1 descritas en `specs/001-mvp-core/tasks.md`.

---

## Audio descriptivo de experiencias

- La ruta `GET /api/v1/experiences/:id/audio` genera un MP3 (en tiempo real) describiendo la experiencia usando el modelo TTS de OpenAI configurado en `backend/.env`.
- El frontend muestra un botón “Escuchar descripción” en la ficha que consume dicho endpoint; es necesario exponer `VITE_API_URL` para que apunte al backend.
- Cada petición se registra y tiene limitación de 10 reproducciones por usuario/IP cada 15 minutos; evita automatizar llamadas masivas.
- Por seguridad, solo se envía al modelo el contenido textual de la experiencia (no se incluyen datos personales del usuario).
- Mientras la base real no esté migrada, el backend expone un dataset de muestras (`backend/src/data/sampleExperiences.ts`) para búsquedas, fichas y audio; así puedes probar la UI y el botón incluso sin tablas creadas.
- Si la llamada a OpenAI falla (por ejemplo, clave ausente), el endpoint devuelve un MP3 de respaldo pre-generado para que la app no quede bloqueada.
- Para validar el audio, levanta el backend (`npm run dev`) y ejecuta:
  ```bash
  curl -o demo.mp3 http://localhost:3000/api/v1/experiences/exp-selva/audio
  ```
  Deberías obtener un archivo reproducible (narración real si la API key funciona o el fallback si no).

---

## Alternativa: modo desarrollo sin Docker

Si necesitas arrancar el MVP rápidamente sin contenedores (por ejemplo, en una demo o para depurar un servicio específico), puedes usar este flujo. Respeta las guías de seguridad (no expongas servicios más allá de tu red local y usa `.env`).

1. **Instala dependencias base**
   - Node.js 20 LTS + npm 10.
   - PostgreSQL 16 con PostGIS 3.4 habilitado (`CREATE EXTENSION postgis;`).
   - (Opcional) MailHog o cualquier SMTP local en `localhost:1025`.

2. **Configura la base de datos**
   ```bash
   createdb travelguia_dev
   psql -d travelguia_dev -c "CREATE EXTENSION IF NOT EXISTS postgis;"
   ```
   Ajusta roles/contraseñas según tu política de mínimo privilegio.

3. **Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edita DATABASE_URL para apuntar a tu Postgres local, por ejemplo:
   # DATABASE_URL="postgresql://postgres:password@localhost:5432/travelguia_dev"
   npm run prisma:migrate
   npm run seed   # opcional
   npm run dev
   ```
   - El API quedará en `http://localhost:3000`.
   - Verifica `/health` antes de continuar.

4. **Frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   # Garantiza que VITE_API_URL coincida con el backend (por defecto http://localhost:3000/api/v1)
   npm run dev
   ```
   - La app quedará en `http://localhost:5173`.

5. **Servicios opcionales**
   - Si no usas MailHog, define `SMTP_HOST`, `SMTP_PORT`, etc. en `backend/.env` para apuntar a tu servidor SMTP local.
   - Usa `npm run lint`/`npm test` en ambos paquetes según necesites.

6. **Recomendaciones**
   - Cierra puertos cuando no los uses.
   - Nunca dejes `JWT_SECRET` con el valor por defecto.
   - Documenta cualquier cambio que afecte seguridad en `docs/security/security_decisions.md`.

Este camino elimina la capa adicional de Docker y es útil para cambios puntuales; vuelve al flujo containerizado para asegurar paridad con el equipo.
