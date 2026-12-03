# ADR-0005: Serverless backend on AWS instead of Spring Boot + PostgreSQL

- **Status:** Accepted
- **Date:** 2023–2024 (recorded on 2026-11-28)
- **Deciders:** Gleyton Lima
- **Type:** Retroactive
- **Supersedes:** the first 2022 version (no ADR)

## Context

In 2022 there was a first version of the backend:

- `liraa-backend` — Spring Boot 2.7 / Java 11, JPA, PostgreSQL, Docker Compose, dashboards in Kibana;
- `liraa-keycloak` — authentication with Keycloak;
- `liraa-pgsync` — PostgreSQL → Elasticsearch synchronization.

This architecture requires always-on servers (application, database, Keycloak, Elasticsearch).
The expected volume is small and seasonal: about 5,500 municipalities sending 1 to 4
surveys per year, concentrated in the months of the LIRAa cycle. *(Motivation for the change
inferred from the TCC, section 3.1.)*

## Decision

The backend becomes serverless on AWS, provisioned with Terraform (`liraa-backend-serverless`):

1. **API Gateway** (REST) with a Cognito authorizer receives the submissions;
2. the **validation Lambda** validates the payload (JSON Schema) and publishes to an **SNS** topic;
3. the topic delivers to an **SQS** queue;
4. the **processing Lambda** consumes the queue and writes to the database;
5. the **management Lambda** handles listing and deletion for administrators.

## Alternatives considered

- **Keep Spring Boot on a server/container** — fixed cost for a very low, seasonal load.

## Consequences

- Cost close to zero outside the LIRAa cycles.
- The queue decouples receiving from processing and allows reprocessing.
- Dependency on AWS (lock-in) and on runtimes that expire: in 2026 two Lambdas are still on
  Node.js 14, unsupported.
- The 2022 repositories remain as history and should be archived on GitHub.

## Update (2026-12-02)

The three Lambdas use `nodejs22.x` and the AWS SDK v3. The database is DynamoDB
([ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md)). The management Lambda also handles
organizations, invitations and account, and decides access by the role in the organization
([ADR-0018](0018-organizacoes-multi-tenant.md)).

## References

- `liraa-backend-serverless/infra/*.tf`, `liraa-docs/diagramas/backend.puml`.
- TCC, section 3.1.
