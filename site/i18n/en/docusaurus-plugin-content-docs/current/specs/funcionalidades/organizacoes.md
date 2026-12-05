# Feature: organizations (self-service multi-tenant)

- **Status:** Implemented on 2026-12-02 in `liraa-backend-serverless` and in `liraa-app` (includes F-ORG-008).
- **Basis:** [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md); [submissions API](api-envios.md);
  [account](conta.md); [country profile](perfil-pais.md) (F-PAIS-004).

## Context

Each submission to the server belongs to an organization (a health department, a regional office, a course).
Whoever creates the organization is its owner and invites the team by link. One organization does not see the data of
another. Using the app without an account stays the same: the organization only matters for submitting and for the dashboard.

## Roles

| | Owner | Manager | Agent |
|---|---|---|---|
| Submit surveys | Yes | Yes | Yes |
| Submissions dashboard and delete submission | Yes | Yes | No |
| Invite | Any role | Manager or agent | No |
| See members and invites; revoke invite | Yes | Yes | No |
| Change someone's role, make owner | Yes | No | No |
| Remove member | Anyone | Agents only | No |
| Rename and delete the organization | Yes | No | No |
| Leave the organization | Yes, if not the only owner | Yes | Yes |

The organization **never ends up without an owner**: the last owner cannot be demoted, removed or taken out.

## F-ORG-001 — Create organization

Anyone logged in creates an organization with a **name** (3 to 80 characters), a **main country**
(only the dashboard's initial filter; submissions from any country are accepted) and the **training** flag
(optional, shown as a tag). Whoever creates it becomes the owner and the organization becomes the active one. Each
account can own up to 10 organizations.

**Acceptance criterion:** a new account, with no group at all in Cognito, creates "SES Colômbia
(treino)", and submitting a survey from Medellín already works.

## F-ORG-002 — Active organization

The app stores on this device which organization is active and shows it in the account menu. Submission and dashboard
use the active one. With only one, it is the active one; when joining a new one through an invite, the new one becomes active.

## F-ORG-003 — Invites by link

1. Owner or manager generates a link `https://liraa.maolabs.com.br/convite/<código>` with the role and
   a validity of **7 days**. The link works for several people until it expires or is revoked.
2. Whoever opens the link sees the organization name and the role; without login, they sign in first and come back to the invite.
   On accepting, they become a member with that role. Someone who is already a member keeps their current role.
   A link with a code outside the format shows "Invalid or expired invite" without asking the server.
3. Owner and manager see the active invites and can revoke them.
4. Whoever joins triggers the "joined the organization" notification for owners and managers who
   turned it on ([notifications](notificacoes.md), F-NOT-002).
5. An invite is valid while its creator could still create it: if the person leaves the organization
   (or deletes their account), their invites are revoked; if their role changes, the invites the new
   role cannot create are revoked (a manager who becomes an agent loses all of them; an owner who
   becomes a manager, the owner ones).

**Acceptance criteria:**

1. A manager cannot generate an owner invite (400).
2. An expired or revoked invite shows "Invalid or expired invite" and does not grant entry.
3. After the invite's creator leaves the organization, the invite shows "Invalid or expired invite".

## F-ORG-004 — Members

Owner and manager see each member's name, email and role. The owner changes roles (including making
another member an owner, for vacations and leaves) and removes members; the manager removes agents.
Anyone can leave the organization, except the only owner.

**Acceptance criteria:** with two owners, one demotes the other to manager; with only one, demoting the last
owner returns 409. If both owners stop being owners at the same time, one of them gets 409 and the
organization keeps an owner.

**Organization notices.** Owner and manager write notices for the team on the organization page, to
send right away or schedule (once, every week or every month), choosing the roles that receive them
([notifications](notificacoes.md), F-NOT-004).

## F-ORG-005 — Submission and dashboard

1. The submission carries the `organizacao` (id) and the territory (F-TER below). The server checks that the person
   is a member of that organization; otherwise, 403.
2. The dashboard (`GET /liraa?org=<id>`) and deleting a submission require owner or manager of the organization. Filters:
   country, region or municipality (at least one) and year, as in the [submissions API](api-envios.md).
3. Deleting the organization (owner, confirming by typing the name) deletes its submissions, members and
   invites.

## F-ORG-008 — Download submissions as CSV

In the submissions dashboard, owner and manager tap **Download CSV**: the app fetches **all** pages of the
current filters (organization, country, region, municipality and year; 100 at a time, up to 5,000 submissions) and builds
the file on the device, with no new server route.

- One row per submission: country, state or region, municipality, municipality code (`BR1302603`,
  `HN0801`), type, start, end, IIP and IB of *Ae. aegypti* and *Ae. albopictus*, strata by risk
  (low, medium, high), containers A1 to E, submitted on and submitted by ("(account deleted)" when the
  account was deleted, F-CONTA-001).
- Header in the app language. In Portuguese and Spanish, `;` and decimal comma (Excel in those regions
  opens it directly); in English, `,` and period. UTF-8 with BOM, dates `AAAA-MM-DD`, numbers with up to 4 decimal places.
- Name: `liraa-envios-<organizacao>-<pais>-<ano>.csv`, without accents or spaces.
- Text starting with `=`, `+`, `-`, `@`, tab or carriage return gets an apostrophe in front, so the
  spreadsheet shows the text instead of treating it as a formula. Numbers stay as they are.
- With no submissions in the filters, it warns instead of downloading an empty file; on failure, it warns and nothing is downloaded.

## F-TER — Submission territory

| Level | Brazil | Other countries |
|---|---|---|
| Country | `BR` | ISO code: `HN`, `CO`… |
| Region | `BR` + first 2 digits of IBGE: `BR13` | Region P-code: `HN08` |
| Municipality | `BR` + IBGE: `BR1302603` | Municipality P-code: `HN0801` |

The app sends `pais` and, outside Brazil, `municipio_codigo` and `regiao_codigo`. The server checks that
the municipality starts with the region and the region with the country (otherwise, 400). Without `pais`, it is Brazil.

## F-ORG-006 — Account deletion

Before deleting, the server checks whether the person is the **only owner** of some organization. If so, it
returns 409 with the names, and the app asks to make another member an owner or delete the organization. If not,
the person leaves all organizations, the submissions are anonymized and the login is deleted ([F-CONTA-001](conta.md)).

## F-ORG-007 — Migration

The script `liraa-backend-serverless/lambda/scripts/migrar-organizacao.js` creates the maintainer's
organization (owner by the Cognito `sub`) and moves the old submissions into it (keys with the IBGE only).
Run it once after the deploy; it can be repeated with no effect.
