# Security Decisions (Security ADRs)


Este documento registra decisiones arquitectónicas de seguridad relevantes para el backend, frontend, datos, autenticación, autorización y flujos sensibles.


---


## Plantilla para nuevas decisiones


```markdown
# ADR-S<NUM>: <Título breve>


## Fecha
YYYY-MM-DD


## Estado
- Propuesto
- Aceptado
- Rechazado
- Deprecado


## Contexto
Describe el problema o riesgo de seguridad que motiva esta decisión.


## Decisión
Explica la solución elegida, explícita y verificable.


## Consecuencias
### Positivas
- ...
### Negativas / trade-offs
- ...


## Principios aplicados
- Principio de mínimo privilegio
- Defensa en profundidad
- Validación estricta
- Seguridad por defecto
- Separación de responsabilidades


## Implementación
Cómo aplicar la decisión en código, APIs, infra o configuración.


## Verificación
Cómo validar la correcta aplicación (tests, auditoría, Playwright, logs).


## Notas
Información adicional útil.

# Ejemplo 1
# ADR-S01: Separación entre API pública e interna


## Fecha
2025-11-18


## Estado
Aceptado


## Contexto
La app necesita exponer endpoints públicos y privados. Mezclarlos incrementa la superficie de ataque.


## Decisión
Crear dos superficies:
- /api/public/* → accesible por usuarios autenticados
- /api/internal/* → accesible solo por servicios internos


## Consecuencias
### Positivas
- Menor riesgo de exposición
### Negativas
- Más complejidad en despliegue


## Principios aplicados
- Mínimo privilegio
- Separación de responsabilidades


## Implementación
- Routers separados
- Middleware independiente
- Firewall bloqueando /api/internal/* para tráfico externo


## Verificación
- Tests E2E asegurando 403 desde cliente para /api/internal/*

# Ejemplo 2

# ADR-S02: Cifrado de columnas sensibles


## Fecha
2025-11-18


## Estado
Propuesto


## Contexto
La base de datos contiene PII como correo, ubicaciones y actividades.


## Decisión
Cifrar columnas sensibles mediante librería nativa del stack elegido.


## Consecuencias
### Positivas
- Mayor protección si hay brecha de datos
### Negativas
- Penalización de rendimiento


## Principios aplicados
- Minimizar impacto de brechas
- Seguridad por diseño


## Implementación
Pendiente del stack backend definitivo.


## Verificación
- Tests unitarios de cifrado/descifrado

---

# ADR-S03: Sanitización de PII y rate limiting en reseñas

## Fecha
2025-11-20

## Estado
Aceptado

## Contexto
Los formularios de reseñas/comentarios aceptan texto libre enviado por usuarios autenticados. Sin controles podría filtrarse PII (emails, teléfonos, direcciones) incumpliendo `docs/security/security_guidelines.md` y no habría límites para abuso (spam, scraping o forcejeo contra la API).

## Decisión
- Aplicar `sanitize-html` + reemplazos regex server-side antes de persistir `reviewText`/`commentText`, sustituyendo emails, teléfonos y direcciones por placeholders legibles.
- Añadir middleware de `express-rate-limit` con clave `userId` (no IP) para restringir a 5 creaciones de reseñas/comentarios por usuario cada hora.
- Registrar en Winston todos los bloqueos (`security.rate_limit_exceeded`) para facilitar observabilidad.

## Consecuencias
### Positivas
- Reduce riesgo de almacenar PII accidental y simplifica moderación.
- Previene abuso básico de los endpoints con una medida proporcional.
### Negativas / trade-offs
- Usuarios legítimos con muchas reseñas en poco tiempo deberán esperar; habrá que ajustar límites en el futuro.
- Sanitización agresiva puede eliminar contenido válido (p.ej. reseñas de direcciones); se documenta como decisión consciente.

## Principios aplicados
- Validación estricta.
- Seguridad por defecto.
- Separación de responsabilidades (middleware reusable para futuras rutas).

## Implementación
- `backend/src/middleware/piiSanitizer.ts` para limpiar campos de texto y reutilizarlo en POST/PATCH.
- `backend/src/middleware/rateLimit.ts` encapsula el limitador por usuario y logging.
- `backend/src/routes/reviews.ts` aplica ambos middleware, preparando su reutilización en futuros comentarios.

## Verificación
- `npm run lint` y pruebas manuales enviando payloads con `user@example.com` observan `[email removed]` en base.
- Revisar logs para confirmar disparo de `security.rate_limit_exceeded` al sexto POST en <1 h.

## Notas
- Cuando se implementen comentarios (T016) deben reutilizar los mismos middleware para mantener consistencia.

---

# ADR-S04: Narración de experiencias vía OpenAI TTS

## Fecha
2025-11-20

## Estado
Aceptado

## Contexto
El cliente pidió un botón “Escuchar descripción” para cada experiencia. Necesitamos sintetizar audio sin montar infraestructura propia y cumpliendo el mandato de privacidad (solo se debe enviar texto descriptivo del recurso, sin datos de usuario ni PII).

## Decisión
- Consumir el endpoint `audio.speech.create` de OpenAI con Whisper/TTS (`gpt-4o-mini-tts`, voz `alloy`) desde el backend, usando un token proporcionado en `OPENAI_API_KEY`.
- Centralizar la llamada en `backend/src/services/textToSpeech.ts` y generar el guion mediante `buildAudioScript` para ampliar la descripción con datos de seguridad/sostenibilidad.
- Exponer `GET /api/v1/experiences/:id/audio` con rate limiting (10 peticiones/15 min por usuario/IP) y logging de errores.

## Consecuencias
### Positivas
- Entregamos rápidamente la nueva capacidad sin mantener un motor de TTS propio.
- El backend controla la salida (formato MP3) y evita exponer el token en el frontend.
### Negativas / trade-offs
- Dependemos de disponibilidad/costo de OpenAI; hay que monitorear tiempos de respuesta.
- Necesidad de cumplir con los términos del proveedor y evitar enviar información sensible.

## Principios aplicados
- Separación de responsabilidades (el backend media con terceros, el frontend nunca ve el secreto).
- Validación estricta y mínimo privilegio (rate limiting y filtrado del texto enviado).
- Seguridad por defecto (endpoint público controla abuso y respuesta fail-safe).

## Implementación
- Configuración en `backend/src/config.ts` (`OPENAI_API_KEY`, modelo y voz).
- Servicio `services/textToSpeech.ts` + helper `services/audioDescriptionBuilder.ts`.
- Nueva ruta en `routes/experiences.ts` + botón en `frontend/src/components/AudioDescriptionButton.tsx`.

## Verificación
- `npm run lint` en backend.
- Probar `curl http://localhost:3000/api/v1/experiences/<id>/audio --output demo.mp3` con un token válido.

## Notas
- Documentar cualquier cambio de proveedor/modelo en este ADR y actualizar a la vez el README.
