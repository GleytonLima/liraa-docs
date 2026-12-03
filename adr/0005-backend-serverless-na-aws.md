# ADR-0005: Backend serverless na AWS no lugar de Spring Boot + PostgreSQL

- **Status:** Aceita
- **Data:** 2023–2024 (registrada em 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroativa
- **Substitui:** a primeira versão de 2022 (sem ADR)

## Contexto

Em 2022 existiu uma primeira versão do backend:

- `liraa-backend` — Spring Boot 2.7 / Java 11, JPA, PostgreSQL, Docker Compose, dashboards em Kibana;
- `liraa-keycloak` — autenticação com Keycloak;
- `liraa-pgsync` — sincronização PostgreSQL → Elasticsearch.

Essa arquitetura exige servidores sempre ligados (aplicação, banco, Keycloak, Elasticsearch).
O volume esperado é pequeno e sazonal: cerca de 5,5 mil municípios enviando de 1 a 4
levantamentos por ano, concentrados nos meses de ciclo do LIRAa. *(Motivação da troca
inferida a partir do TCC, seção 3.1.)*

## Decisão

O backend passa a ser serverless na AWS, provisionado com Terraform (`liraa-backend-serverless`):

1. **API Gateway** (REST) com autorizador do Cognito recebe os envios;
2. **Lambda de validação** valida o payload (JSON Schema) e publica num tópico **SNS**;
3. o tópico entrega numa fila **SQS**;
4. a **Lambda de processamento** consome a fila e grava no banco;
5. a **Lambda de gerenciamento** atende listagem e exclusão para administradores.

## Alternativas consideradas

- **Manter Spring Boot em servidor/contêiner** — custo fixo para uma carga muito baixa e sazonal.

## Consequências

- Custo próximo de zero fora dos ciclos do LIRAa.
- A fila desacopla o recebimento do processamento e permite reprocessar.
- Dependência da AWS (lock-in) e de runtimes que expiram: em 2026 duas Lambdas ainda estão em
  Node.js 14, sem suporte.
- Os repositórios de 2022 ficam como histórico e devem ser arquivados no GitHub.

## Atualização (2026-12-02)

As três Lambdas usam `nodejs22.x` e o AWS SDK v3. O banco é o DynamoDB
([ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md)). A Lambda de gerenciamento também cuida de
organizações, convites e conta, e decide o acesso pelo papel na organização
([ADR-0018](0018-organizacoes-multi-tenant.md)).

## Referências

- `liraa-backend-serverless/infra/*.tf`, `liraa-docs/diagramas/backend.puml`.
- TCC, seção 3.1.
