# ADR-0014: Replace MongoDB Atlas with Amazon DynamoDB

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New
- **Supersedes:** [ADR-0006](0006-mongodb-atlas-e-charts.md) (MongoDB Atlas and MongoDB Charts)

## Context

LIRAa submissions are kept in a free MongoDB Atlas cluster ([ADR-0006](0006-mongodb-atlas-e-charts.md)).
Atlas **pauses the free cluster after 30 days without activity** (current documentation; older
pages said 60). While paused, it neither reads nor writes, and only comes back when someone resumes
it in the Atlas panel: a connection through the driver is not enough. This happened in 2026 and
took the backend down. A system that each municipality uses a few times a year will often sit idle
for more than 30 days.

Atlas was chosen because of **MongoDB Charts**, which generated the dashboards by reading the same
cluster. [ADR-0013](0013-mapa-de-risco-por-municipio.md) already brings the risk map into the
app, which removes the main reason to depend on Atlas.

The backend's use of the database is small (`liraa-backend-serverless/lambda/adapters/database-adapter.js`):

- **write** each validated submission, with a summary (indices, classifications, breeding sites,
  municipality point), in the processing Lambda;
- **list** for the administrative area, filtering by UF, IBGE code and period, sorting by
  period, with paging (`skip`/`limit`) and total;
- **delete** a submission by id.

The volume is also small: each submission is aggregated and is a few KB. Even with all 5,570
municipalities sending 6 cycles a year, that is about 33 thousand items and less than 100 MB a
year.

The rest of the backend is already on AWS (API Gateway, Lambdas, SNS, SQS, Cognito), described in
Terraform ([ADR-0005](0005-backend-serverless-na-aws.md)). Today the Lambdas keep the Atlas username
and password in environment variables, and use the `nodejs14.x` runtime, which AWS has already
discontinued.

## Decision

We will store the submissions in an **Amazon DynamoDB** table created by the Terraform of
`liraa-backend-serverless`, with access through the Lambdas' IAM permissions, and we will stop using
MongoDB Atlas and MongoDB Charts. The dashboards and the map become app screens
([ADR-0013](0013-mapa-de-risco-por-municipio.md)), fed by the API.

### Model of the `liraa-levantamentos` table

A single table, with keys designed from the queries above:

| Item | PK | SK | Use |
|---|---|---|---|
| Submission | `MUN#<ibge>` | `ENVIO#<periodo_inicio>#<id>` | The full submission and the summary; lists a municipality's submissions |
| Current cycle summary | `MAPA#<ano>` | `<ibge>` | The summary of each municipality's most recent submission in the year, overwritten on every submission; feeds the map and the dashboards with one query |

Global secondary indexes (GSI) on the submission item:

| Index | PK | SK | Use |
|---|---|---|---|
| `por-uf` | `UF#<uf>` | `<periodo_inicio>#<ibge>` | List by UF, with period range and ordering |
| `por-ano` | `ANO#<ano de periodo_inicio>` | `<periodo_inicio>#<ibge>` | General list by year, with period range and ordering |

- **Submission id:** generated during processing; the delete API receives the item key (PK and SK
  encoded), with no lookup needed.
- **Capacity:** provisioned mode with low capacity (for example, 5 read and 5 write on the table
  and indexes), within the permanent free tier (25 GB, 25 read units and 25 write units). On-demand
  mode would cost cents at this volume, but does not have the free requests.

## Alternatives considered

- **Stay on Atlas, with a scheduled Lambda that accesses the database every week** — avoids the
  pause with a minimal change, but keeps the password in the Lambdas, the 512 MB limit of the free
  tier, a service outside AWS created by hand and a pause rule that the vendor has already changed
  once.
- **Paid Atlas (Flex or dedicated tier)** — does not pause, but creates a fixed monthly cost for a
  project with no budget.
- **Amazon RDS / Aurora Serverless (PostgreSQL)** — free-form queries, but RDS has no permanent free
  tier and Aurora Serverless charges for the minimum capacity; it goes back to the 2022 model that
  [ADR-0005](0005-backend-serverless-na-aws.md) abandoned.
- **Store the submissions as JSON files in S3** — cheap and no pause, but listing with filters
  would require our own index or Athena, more pieces than a table.

## Consequences

- **Positive:**
  - The backend no longer goes down due to inactivity.
  - Everything in the same AWS account and the same Terraform; no manual setup in Atlas.
  - No database password in the Lambdas: access is through each function's IAM permission.
  - 25 GB free with no time limit, versus 512 MB in free Atlas.
- **Negative / costs:**
  - **Fixed queries:** only the queries planned in the keys work. A new filter needs a new index
    or a larger read.
  - **No `skip` nor cheap total:** the administrative area list
    (`liraa-app/src/app/levantamento/listar-admin.page.ts`) goes from numbered pages to
    "Load more", with the cursor that DynamoDB returns. The total, if kept, is a count
    that reads the filter's items.
  - **No MongoDB Charts:** the TCC's public dashboards cease to exist until the app has the
    screens of ADR-0013.
  - **400 KB limit per item:** today's aggregated submission fits; if one day the submission
    carries full strata and neighborhoods, they go to S3 and the item stores the address.
- **What now needs to be done:**
  1. Update the Lambdas' runtime from `nodejs14.x` to a supported version and use AWS SDK v3
     (`@aws-sdk/client-dynamodb` and `@aws-sdk/lib-dynamodb`), which already ships in current
     runtimes.
  2. Create the table, the two indexes and the permissions in Terraform; remove the `MONGODB_*`
     variables and the commented-out `secrets.tf`.
  3. Rewrite `database-adapter.js` keeping the same functions (`inserirDocumento`,
     `listarLevantamentos`, `deletarLevantamento`) and add writing the `MAPA#<ano>` item.
  4. Change the paging of the API (`offset` to `cursor`) and of the administration screen.
  5. There is no data to migrate: the Atlas database has been empty since the pause. If there are
     submissions before the switch, export them from Atlas and rewrite them with a one-off script.
  6. Mark [ADR-0006](0006-mongodb-atlas-e-charts.md) as superseded by this one (done on acceptance).

## Update (2026-12-02)

All steps were done (Lambdas on `nodejs22.x`, table in `infra/dynamodb.tf`, cursor
paging, no total). [ADR-0018](0018-organizacoes-multi-tenant.md) put the organization in front
of all keys and replaced `UF#` with region (`REG#`): `ORG#<org>#MUN#<município>`,
`ORG#<org>#REG#<região>`, `ORG#<org>#ANO#<país>#<ano>` and `ORG#<org>#MAPA#<país>#<ano>`. The table
and the indexes (`por-uf`, `por-ano`) remain the same.

## References

- `liraa-backend-serverless/lambda/adapters/database-adapter.js`,
  `lambda/gerenciar-levantamentos.js`, `lambda/processador.js`, `infra/*.tf`.
- `liraa-app/src/app/levantamento/listar-admin.page.ts`.
- [Atlas: pause and terminate clusters](https://mongodb.com/docs/atlas/pause-terminate-cluster/).
- [Atlas: free tier limits](https://mongodb.com/docs/atlas/reference/free-shared-limitations/).
- [DynamoDB pricing](https://aws.amazon.com/dynamodb/pricing/) and
  [AWS free tier for databases](https://aws.amazon.com/free/database/).
