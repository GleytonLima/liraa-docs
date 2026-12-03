# ADR-0006: MongoDB Atlas como base de datos y MongoDB Charts para dashboards

- **Estado:** Sustituida por [ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md)
- **Fecha:** 2023–2024 (registrada el 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroactiva
- **Sustituye:** PostgreSQL + Elasticsearch/Kibana de la versión de 2022

## Contexto

Cada envío de LIRAa es un documento autocontenido (municipio, período, índices, clasificaciones por
riesgo y criaderos) que rara vez se actualiza. La versión de 2022 necesitaba PostgreSQL y un
Elasticsearch sincronizado solo para generar dashboards.

## Decisión

Los envíos se graban como documentos en la colección `levantamentos` de la base `liraa`, en un clúster
**MongoDB Atlas** (capa gratuita). Los dashboards públicos se hacen en **MongoDB Charts**,
leyendo directamente del mismo clúster y filtrando el último envío de cada municipio por período.

## Alternativas consideradas

- **PostgreSQL + Elasticsearch/Kibana** (versión de 2022) — dos bases y un sincronizador para
  mantener.
- **DynamoDB** *(inferido)* — más alineado con AWS, pero sin herramienta de dashboards equivalente
  a Charts.

## Consecuencias

- Un solo lugar para datos y dashboards, sin servidor propio.
- La capa gratuita **pausa el clúster por inactividad** (ocurrió en 2026): el backend queda fuera
  de servicio hasta que alguien reanude el clúster manualmente.
- Los datos enviados se agregan por municipio y no contienen datos personales, además del nombre y
  el correo electrónico del usuario que envió.

## Referencias

- `liraa-backend-serverless/lambda/adapters/database-adapter.js`.
- TCC, secciones 2.3.8 y 3.1.
