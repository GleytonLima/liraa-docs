# ADR-0002: Usar liraa-docs como hub de specs, reglas de negocio y ADR

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

El proyecto está dividido en repositorios independientes:

| Repositorio | Rol |
|---|---|
| `liraa-calculadora-typescript` | Biblioteca de cálculo (plan de muestreo, sorteo, índices) |
| `liraa-app` | SPA/app Ionic + Angular |
| `liraa-backend-serverless` | API, Lambdas e infraestructura (Terraform) |
| `liraa-docs` | Documentación y diagramas |
| `liraa-backend`, `liraa-keycloak`, `liraa-pgsync` | Primera versión (2022), descontinuada |

Las reglas de negocio de LIRAa/LIA (por ejemplo, cuándo hacer LIA, tamaño de la muestra, rangos de
riesgo, formato del archivo `.lira`) las usa más de un repositorio: la calculadora las implementa,
la app las muestra y el backend las valida. Adoptaremos un enfoque de **Spec-Driven Development**, en el que la
especificación se escribe antes del código y sirve de fuente de verdad para personas y agentes de IA.

## Decisión

El repositorio `liraa-docs` pasa a ser la **fuente única** de:

- `specs/` — especificaciones de dominio y de funcionalidades, con reglas identificadas
  (`RN-<ÁREA>-NNN`);
- `adr/` — registros de decisiones de arquitectura;
- `sistema-oficial/` — evidencias extraídas del Sistema LIRAa/LIA oficial;
- `diagramas/` — diagramas PlantUML (ya existentes).

Los repositorios de código referencian las reglas por sus IDs (en pruebas, comentarios y PR) y
tendrán un `CLAUDE.md` que apunta a este repositorio.

## Alternativas consideradas

- **Monorepo** — specs y código lado a lado es el arreglo ideal para SDD, pero exige migrar
  el historial y los pipelines de CI (Firebase Hosting y deploy en AWS). Puede reevaluarse en una ADR futura.
- **Specs en cada repositorio** — las reglas compartidas terminarían duplicadas o
  divergentes entre calculadora, app y backend.

## Consecuencias

- Cambio de regla = PR en `liraa-docs` primero, después en los repositorios de código.
- Riesgo de que la spec y el código diverjan; mitigado por las pruebas de la calculadora que citan los IDs de las
  reglas.
- Los agentes que trabajan en un repositorio de código necesitan leer `liraa-docs` (instrucción en el
  `CLAUDE.md` de cada repo).

## Actualización (2026-12-02)

Cada repositorio de código apunta aquí mediante `AGENTS.md`, no mediante `CLAUDE.md`. La documentación
también se publica como sitio Docusaurus ([ADR-0019](0019-site-da-documentacao-com-docusaurus.md)).

## Referencias

- [specs/README.md](../specs/README.md)
- [ADR-0001](0001-registrar-decisoes-com-adr.md)
