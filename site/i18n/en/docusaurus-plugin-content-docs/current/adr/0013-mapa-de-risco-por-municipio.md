# ADR-0013: Risk map by municipality, without a block map

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

Regional, state and federal managers receive LIRAa results from hundreds of
municipalities and need to see at a glance where the risk is. The TCC dashboard (2024) had a heat
map in MongoDB Charts ([ADR-0006](0006-mongodb-atlas-e-charts.md)).

Three types of map were considered:

| Map | For whom | Value | Data available |
|---|---|---|---|
| Risk by municipality | Regional office, state, Ministry | High | Yes: IBGE's public municipal mesh, linked by the IBGE code that every submission already has |
| Outline of the municipality itself | Coordinator | Low | Yes |
| Drawn blocks | Coordinator and agents | High | **No**: IBGE does not publish blocks; municipalities have them in their own maps, often on paper |

## Decision

1. The app will have a **choropleth risk map by municipality**, in the received submissions area
   (users of the `admin-group` group), colored by the IIP *aegypti* classification of the latest
   submission of each municipality in the chosen cycle (RN-IND-006, RN-IND-007), with filters by
   UF and cycle.
2. The base is the **IBGE municipal mesh**, in a **simplified** version, in **TopoJSON**, served
   **per UF** and cached by the PWA, to load only the open state and work offline.
3. There will **not** be a block or neighborhood map. Drawing, distributing and recording blocks
   continues to be done by number, as in the Sistema LIRAa/LIA.
4. There will **not** be a map in the coordinator's flow (registration, plan, draw, consolidated
   report).

## Alternatives considered

- **Block map** (drawn in the app, from OpenStreetMap or the Conta Ovos API) —
  the most useful for the field, but it requires data that municipalities do not have digitized and
  greatly increases the scope. Out of scope; reassess only with a new ADR.
- **Stay in MongoDB Charts** — it lives outside the app, without the app's filters and visual
  standard, and depends on the Atlas cluster being active.
- **Map of all of Brazil at once** — a larger file than needed; whoever looks it up almost always
  looks at one state.

## Consequences

- The map is readable without color: each municipality has a label or tooltip with name, IIP and
  risk, and there is an equivalent table beside it (accessibility, [experience decisions](../ux/decisoes-de-experiencia.md#acessibilidade)).
- Municipalities with no submission in the cycle appear in gray, with the legend "no submission".
- Before implementing: choose the mesh source (IBGE files or the IBGE meshes API),
  measure the size per UF after simplifying and record the license and attribution on screen.
- If OpenStreetMap is ever used as a background, displaying the credit is mandatory.

## Update (2026-12-02)

The map is in the active organization's dashboard, visible to owners and managers, with filters by
country, region and cycle ([ADR-0018](0018-organizacoes-multi-tenant.md)). Not yet implemented.

## Update (2026-12-03): implemented

Implemented in `liraa-app` as the **Dashboard** tab of the submissions screen
([risk dashboard](../specs/funcionalidades/painel-de-risco.md), F-PNL-004). Choices for the "Before
implementing" item:

- **Mesh source:** IBGE meshes API v3, minimum quality, TopoJSON per state, stored in the app in
  `assets/malhas/<UF>.json` (27 files, 5,570 municipalities, 1.4 MB in total; the largest, MG, is
  200 KB). The PWA caches each file the first time it is opened.
- **Drawing:** SVG made in the app, without a map library (equirectangular projection corrected by
  the mean latitude, enough for one state).
- **Attribution:** "Municipal boundaries: IBGE" below the map. Public IBGE data.
- **Cycle:** month the period starts. Outside Brazil, for now, only the table.

## References

- [ADR-0008](0008-complementar-conta-ovos-e-sistema-oficial.md), [ADR-0012](0012-padrao-digital-de-governo-sem-marca-govbr.md)
- IBGE — Malhas territoriais (municipal mesh).
