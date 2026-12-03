# ADR-0006: MongoDB Atlas as database and MongoDB Charts for dashboards

- **Status:** Superseded by [ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md)
- **Date:** 2023–2024 (recorded on 2026-11-28)
- **Deciders:** Gleyton Lima
- **Type:** Retroactive
- **Supersedes:** PostgreSQL + Elasticsearch/Kibana from the 2022 version

## Context

Each LIRAa submission is a self-contained document (municipality, period, indices, classifications
by risk and breeding sites) that is rarely updated. The 2022 version needed PostgreSQL and a
synchronized Elasticsearch just to generate dashboards.

## Decision

Submissions are stored as documents in the `levantamentos` collection of the `liraa` database, in a
**MongoDB Atlas** cluster (free tier). The public dashboards are made in **MongoDB Charts**,
reading directly from the same cluster, filtering the latest submission of each municipality by
period.

## Alternatives considered

- **PostgreSQL + Elasticsearch/Kibana** (2022 version) — two databases and a synchronizer to
  maintain.
- **DynamoDB** *(inferred)* — a better fit with AWS, but without a dashboard tool equivalent
  to Charts.

## Consequences

- A single place for data and dashboards, with no server of our own.
- The free tier **pauses the cluster due to inactivity** (it happened in 2026): the backend is down
  until someone resumes the cluster manually.
- The submitted data is aggregated by municipality and contains no personal data, other than the
  name and e-mail of the user who sent it.

## References

- `liraa-backend-serverless/lambda/adapters/database-adapter.js`.
- TCC, sections 2.3.8 and 3.1.
