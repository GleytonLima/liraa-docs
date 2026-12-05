# Feature: submissions API on DynamoDB

- **Status:** Implemented in `liraa-backend-serverless` and in `liraa-app` (2026-11-28) and deployed on AWS.
- **Basis:** [ADR-0014](../../adr/0014-dynamodb-no-lugar-do-mongodb-atlas.md) (DynamoDB instead of
  MongoDB Atlas); [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (map by municipality).
- **Contract:** `liraa-backend-serverless/infra/openapi.yaml`.

> Since [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md), each submission belongs to an
> organization and the keys carry the organization and the territory (`ORG#<org>#MUN#BR1302603`,
> `ORG#<org>#REG#BR13`, `ORG#<org>#ANO#BR#2026`, `ORG#<org>#MAPA#BR#2026`). The listing requires `org`
> and `pais` (or `regiao`/`municipio`), and access follows the roles in the [organizations spec](organizacoes.md).
> Where IBGE and UF appear below, read territory; `municipio_uf` and `municipio_ibge` remain as
> shortcuts for Brazil.

## F-API-001 — Store a submission

The processing Lambda receives the already validated submission (SQS queue) and stores:

- the **submission** with a new id, the record, the receipt data and the summary (indices,
  classifications, breeding sites, municipality point). Dates are stored as ISO 8601 text;
- the **current cycle summary** of the municipality (the organization's `MAPA#<pais>#<ano>`), only if the submission is the most recent for the
  municipality in that year (by the period start date). An older submission arriving later
  does not replace a newer one.

The submission id comes from validation: if the queue delivers the same message again, the
submission is not stored again and triggers no second notification.

The body of `POST /liraa` has only the fields of the calculator summary, the organization and the
territory. A field outside these, a text longer than 200 characters, more than 20 classifications or
50 containers, or a body over **32 KB**: 400.

**Acceptance criteria:**

1. Two submissions for the same municipality and year, stored out of order, leave the one with the most
   recent period in the organization's `MAPA#<pais>#<ano>`.
2. Summary dates are stored as text, not as a `Date` object.
3. The same message processed twice leaves a single submission.
4. A body with an extra field, or without the container list, returns 400.

## F-API-002 — List submissions (admin area)

`GET /liraa?org=<id>` (owner or manager of the organization, F-ORG-005), with `pais`, `regiao` or
`municipio` (at least one; with none, it returns 400) and the filters:

| Parameter | Use |
|---|---|
| `org` | Organization (required) |
| `pais`, `regiao`, `municipio` | Territory: `BR`, `BR13`, `BR1302603`, `HN0801` (at least one) |
| `municipio_ibge`, `municipio_uf` | Brazil shortcuts for `municipio` and `regiao` |
| `periodo_inicio`, `periodo_fim` | Range of the period start date (`AAAA-MM-DD`), up to 5 calendar years; without them, the current year. A date in another format, a start after the end or a longer range: 400 |
| `sort` | `periodo_inicio` (ascending) or `-periodo_inicio` (descending, default) |
| `limit` | Items per page, from 1 to 100 (default 10) |
| `cursor` | Value returned by the previous page, to fetch the next one |

Response: `{ "results": [...], "limit": 10, "cursor": "..." | null }`. Each item has `_id`, which is
the id used to delete. A null `cursor` means there are no more pages. **There is no total and no
`offset`**: DynamoDB does not count without reading the items (ADR-0014).

Without UF or municipality, the list walks through the years in the range, one at a time, in the requested order.

**Acceptance criteria:**

1. With `limit=2` and 5 submissions, three calls following the `cursor` return 2, 2 and 1 submissions, and the
   last one has a null `cursor`.
2. A range from 2023 to 2024 without UF lists the submissions of both years, in order.
3. An invalid `cursor`, or one from another query, returns 400.

## F-API-003 — Delete a submission

`DELETE /liraa/{id}` (owner or manager of the submission's organization), with the `_id` in the format
`<org>.<municipio>.<periodo_inicio>.<uuid>`. If the deleted submission was the one in the
municipality summary (the organization's `MAPA#<pais>#<ano>`), the summary becomes that of the most recent remaining submission in that year, or disappears if
none remains.

**Acceptance criterion:** deleting the most recent submission of a municipality makes the organization's `MAPA#<pais>#<ano>` point
to the previous one.

## F-API-004 — Admin area list in the app

The `levantamentos/admin` screen replaces the "Previous / Next" pages with **"Load more"**, which
appends the next page to the list. Changing a filter restarts the list.
