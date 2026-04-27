# AGENTS

## Rol de los agentes

Este repositorio se desarrolla en modo *vibe coding* usando agentes de IA (Claude, Codex u otros) como copilotos permanentes.

Los agentes deben:
- Proponer stacks y decisiones técnicas, pero siempre explicando pros/contras.
- Mantener el diseño **mobile-first**.
- Diseñar un backend + frontend con separación clara de responsabilidades.
- Mantener la seguridad y la privacidad como requisitos explícitos.
- Pensar en escalabilidad básica (multiusuario, futuras recomendaciones con IA).

Los agentes **no** deben:
- Introducir dependencias innecesarias o muy exóticas sin justificarlo.
- Acoplar el sistema a un proveedor cerrado sin discutir alternativas.
- Modificar archivos críticos sin mostrar antes un diff o un plan.

## Producto: App de viajes de naturaleza

Aplicación donde los usuarios pueden:
- Descubrir experiencias de naturaleza (rutas, eventos, localizaciones, guías).
- Compartir sus propias experiencias y valorarlas.
- Ver experiencias y eventos sobre un mapa.
- Ver eventos y reservas en un calendario.
- En el futuro, recibir recomendaciones personalizadas según intereses y comportamiento.

## Requisitos de alto nivel

- **Mobile-first**: el frontend debe priorizar diseño y rendimiento en móviles.
- **Arquitectura**: backend + frontend separados, API(s) bien definidas.
- **Auth**: autenticación de usuarios preparada para evolucionar a OAuth2/SSO.
- **Datos**: modelo preparado para:
  - usuarios
  - experiencias
  - localizaciones geográficas
  - eventos/fechas (para el calendario)
  - valoraciones/comentarios
- **Observabilidad**: dejar ganchos para logging estructurado y métricas básicas.
- **IA futura**: el diseño de datos debe permitir añadir un motor de recomendaciones (por ejemplo, servicio aparte consumiendo eventos/ratings).

## Flujo de memoria

- Memoria inmediata: conversación actual con el agente.
- Memoria de primer nivel: este archivo `AGENTS.md` y `CLAUDE.md`.
- Memoria de largo plazo: código, documentación y contexto indexado por Serena MCP.

## Entorno de curso (Codespaces) — MCPs desactivados

Cuando este repo se usa como template del curso de IA + agentes (módulo 3) en GitHub Codespaces:

- **No hay MCPs disponibles** y no deben proponerse workarounds para activarlos.
- La memoria de largo plazo de Serena **no aplica** en Codespaces; los agentes deben trabajar solo con el contexto del repo.
- El stack del curso es Python 3.11 + SDK Anthropic puro. Ver `SETUP-CODESPACES.md` para el setup del alumno y `.devcontainer/devcontainer.json` para la imagen y dependencias.

## Seguridad by Design (mandato crítico)

Todo el trabajo en este repo (código, infra, ejemplos, documentación) **debe cumplir** las normas de `docs/security/security_guidelines.md`.

Reglas operativas para los agentes (Claude, Codex, otros):

- Antes de diseñar arquitectura, endpoints o modelos de datos, **leer** `docs/security/security_guidelines.md` y asumirlo como contrato.
- Cualquier ejemplo inseguro (hardcoded secrets, SQL sin parámetros, auth débil, etc.) debe ir marcado explícitamente como **ANTI-PATRÓN** con su explicación y alternativa segura.
- Nunca:
  - introducir secretos reales en el repo;
  - desactivar controles de seguridad “solo para probar” sin dejarlo documentado y revertido en el mismo cambio;
  - añadir dependencias que abran superficie de ataque sin justificar necesidad y mitigaciones.
- Requisitos mínimos por defecto:
  - principio de mínimo privilegio en servicios, claves y usuarios;
  - separación clara entre frontend, backend y datos;
  - validación de entrada en capas (cliente, API, dominio);
  - manejo de errores *fail-safe* (si hay duda, se deniega).
- Cualquier decisión de diseño que afecte a autenticación, autorización, cifrado, tratamiento de PII o exposición de servicios debe:
  1. documentarse brevemente en `docs/security/security_decisions.md` (sección “Security ADRs”),
  2. enlazar, cuando aplique, con el principio concreto del documento de guías.

La seguridad no es opcional ni “para después”. Ningún agente puede ignorar este documento.

Los agentes deben mantener estos documentos actualizados cuando haya cambios importantes de alcance, arquitectura o normas.
