# ADR-0005: Backend serverless en AWS en lugar de Spring Boot + PostgreSQL

- **Estado:** Aceptada
- **Fecha:** 2023–2024 (registrada el 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroactiva
- **Sustituye:** la primera versión de 2022 (sin ADR)

## Contexto

En 2022 existió una primera versión del backend:

- `liraa-backend` — Spring Boot 2.7 / Java 11, JPA, PostgreSQL, Docker Compose, dashboards en Kibana;
- `liraa-keycloak` — autenticación con Keycloak;
- `liraa-pgsync` — sincronización PostgreSQL → Elasticsearch.

Esa arquitectura exige servidores siempre encendidos (aplicación, base de datos, Keycloak, Elasticsearch).
El volumen esperado es pequeño y estacional: cerca de 5,5 mil municipios que envían de 1 a 4
levantamientos por año, concentrados en los meses de ciclo de LIRAa. *(Motivación del cambio
inferida a partir del TCC, sección 3.1.)*

## Decisión

El backend pasa a ser serverless en AWS, aprovisionado con Terraform (`liraa-backend-serverless`):

1. **API Gateway** (REST) con autorizador de Cognito recibe los envíos;
2. la **Lambda de validación** valida el payload (JSON Schema) y publica en un tópico **SNS**;
3. el tópico entrega en una cola **SQS**;
4. la **Lambda de procesamiento** consume la cola y graba en la base de datos;
5. la **Lambda de gestión** atiende el listado y la eliminación para administradores.

## Alternativas consideradas

- **Mantener Spring Boot en servidor/contenedor** — costo fijo para una carga muy baja y estacional.

## Consecuencias

- Costo cercano a cero fuera de los ciclos de LIRAa.
- La cola desacopla la recepción del procesamiento y permite reprocesar.
- Dependencia de AWS (lock-in) y de runtimes que expiran: en 2026 dos Lambdas todavía están en
  Node.js 14, sin soporte.
- Los repositorios de 2022 quedan como historial y deben archivarse en GitHub.

## Actualización (2026-12-02)

Las tres Lambdas usan `nodejs22.x` y AWS SDK v3. La base de datos es DynamoDB
([ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md)). La Lambda de gestión también se ocupa de
organizaciones, invitaciones y cuenta, y decide el acceso según el rol en la organización
([ADR-0018](0018-organizacoes-multi-tenant.md)).

## Referencias

- `liraa-backend-serverless/infra/*.tf`, `liraa-docs/diagramas/backend.puml`.
- TCC, sección 3.1.
