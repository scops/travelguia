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
