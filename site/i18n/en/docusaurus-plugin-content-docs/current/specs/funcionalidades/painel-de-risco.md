# Feature: risk dashboard of the submissions

- **Status:** Approved and implemented in `liraa-app` on 2026-12-03.
- **Basis:** [organizations](organizacoes.md) (F-ORG-005, F-ORG-008); [submissions API](api-envios.md);
  [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (risk map);
  [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md); RN-IND-006 and RN-IND-007.

## Context

On the submissions screen, the organization's owner and managers see a list of cards, one per
submission. With dozens of municipalities, the list does not answer what matters: **where the risk is
now** and **whether it is improving**. The dashboard answers that on the same screen, with the same
filters, without a new server route: the app fetches the submissions as for the CSV (F-ORG-008) and
computes on the device.

## F-PNL-001 — "Submissions" and "Dashboard" tabs

1. Below the filters (country, state or region, municipality, year), two tabs: **Submissions** (the
   current list) and **Dashboard**. The filters apply to both.
2. When the Dashboard opens, the app fetches **all** submissions for the filters (100 at a time, up
   to 5,000, as for the CSV), with the standard loading indicator. Changing a filter with the
   Dashboard open fetches again.
3. Failure: warning with "Try again". No submissions: the same empty-list warning.

## F-PNL-002 — Cycle and last submission per municipality

1. A **cycle** is the month the period starts (`periodo_inicio`). A "Cycle" field lists the cycles of
   the loaded submissions, newest first; it starts on the newest.
2. Within the cycle, the **last submission of each municipality** counts (latest receipt date).
   Repeated submissions do not count twice.
3. The municipality's risk is the band of the municipal *aegypti* HII (RN-IND-006, RN-IND-007), from
   the calculator's `classificarRiscoIIP` function. A submission without HII is "no HII".

## F-PNL-003 — Risk in the cycle

1. Count of municipalities by risk: **High**, **Medium**, **Low** (and "no HII", if any), each with
   its color, band name and number.
2. Table of the cycle's municipalities, highest HII first: municipality, state, period, HII, BI and
   the risk as a tag (text + color). It is the accessible form of the map.

## F-PNL-004 — State map (Brazil only, for now)

1. With a **state** selected, the map shows its municipalities colored by the cycle's risk;
   municipalities without a submission in the cycle are gray ("no submission").
2. Hovering over a municipality shows its name, HII and risk. The legend shows the bands and how many
   municipalities fall in each.
3. With "All" states, the map area asks to choose a state. Outside Brazil, it says the map is Brazil
   only for now (the table remains).
4. Boundaries: **IBGE municipal mesh** (meshes API v3, minimum quality, TopoJSON), one file per state
   in `assets/malhas/<UF>.json`, cached by the PWA the first time it is opened. On-screen credit:
   "Municipal boundaries: IBGE".

## F-PNL-005 — HII over time

1. With a **municipality** selected: line of the HII in each cycle of the year, with the risk bands
   in the background (limits 1.0 and 4.0).
2. Without a municipality: stacked bars per cycle with how many municipalities were in each risk.
3. A table with the same numbers sits right below, collapsed ("Show table").

## F-PNL-006 — Containers

Horizontal bars with the share of each container type (A1, A2, B, C, D1, D2, E) among the containers
positive for *Ae. aegypti*, summed over the cycle's submissions (last per municipality). Each bar has
the type name, the percentage and the count.

## Reading rules

- Risk colors: green (Low), amber (Medium), red (High), light gray (no submission). Color never comes
  alone: always with the band name, in the legend, the tooltip and the table.
- Numbers in the language's format (decimal comma or point), with 1 decimal.
- 375 px screens: everything in one column, no horizontal scrolling; the table turns into blocks.

## Acceptance criteria

1. Two submissions of the same municipality in the same cycle count once, by the most recent.
2. HII 0.9 is Low, 1.0 is Medium and 4.0 is High.
3. With a state selected, every municipality of the state appears on the map; those without a
   submission, in gray.
4. The sum of the count by risk is the number of table rows.
