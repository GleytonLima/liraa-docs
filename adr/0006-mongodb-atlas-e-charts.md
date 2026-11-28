# ADR-0006: MongoDB Atlas como banco e MongoDB Charts para dashboards

- **Status:** Substituída por [ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md)
- **Data:** 2023–2024 (registrada em 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroativa
- **Substitui:** PostgreSQL + Elasticsearch/Kibana da versão de 2022

## Contexto

Cada envio do LIRAa é um documento autocontido (município, período, índices, classificações por
risco e criadouros) que raramente é atualizado. A versão de 2022 precisava de PostgreSQL e de um
Elasticsearch sincronizado só para gerar dashboards.

## Decisão

Os envios são gravados como documentos na coleção `levantamentos` do banco `liraa`, num cluster
**MongoDB Atlas** (camada gratuita). Os dashboards públicos são feitos no **MongoDB Charts**,
lendo diretamente do mesmo cluster, filtrando o último envio de cada município por período.

## Alternativas consideradas

- **PostgreSQL + Elasticsearch/Kibana** (versão de 2022) — duas bases e um sincronizador para
  manter.
- **DynamoDB** *(inferido)* — mais aderente à AWS, mas sem ferramenta de dashboards equivalente
  ao Charts.

## Consequências

- Um só lugar para dados e dashboards, sem servidor próprio.
- A camada gratuita **pausa o cluster por inatividade** (aconteceu em 2026): o backend fica fora
  do ar até alguém retomar o cluster manualmente.
- Os dados enviados são agregados por município e não contêm dados pessoais, além de nome e
  e-mail do usuário que enviou.

## Referências

- `liraa-backend-serverless/lambda/adapters/database-adapter.js`.
- TCC, seções 2.3.8 e 3.1.
