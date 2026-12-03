# Feature: in-app Help

- **Status:** Implemented in `liraa-app` on 2026-12-01 (in-app Help, with the main concepts and links to
  the official pages).
- **Basis:** [languages](idiomas.md) (ADR-0015); [journey](jornada.md); [LIA flow](fluxo-lia.md);
  [country profile](perfil-pais.md); rules in [regras-negocio.md](../dominio/regras-negocio.md).

## Context

The app is used by vector control agents and technicians, often in the field and without internet.
The specs and ADRs in this repository are for developers. Help is a different text: short, by
concept and by task, in the app's three languages, and **inside the app**, so it works offline (it
ships in the service worker with the rest of the app). A separate site (GitHub Pages) would not
open without a network.

## F-AJU-001 — Help screen

1. **Help** item in the side menu, below "Surveys", visible with or without login.
2. Route `/ajuda` shows the article index followed by the articles, on the same page.
3. Route `/ajuda/:artigo` opens the same screen already at the article (for links from other screens
   and for sharing). Nonexistent article: opens at the top, with no error.
4. Text in the active language; switching the language switches Help immediately.
5. External links open in a new tab and say they need internet.

## F-AJU-002 — Articles

| Id | Topic |
|---|---|
| `liraa-e-lia` | What LIRAa and LIA are; when the app uses each one (RN-TIPO-001, RN-TIPO-002) |
| `etapas` | The steps in the app (6 in LIRAa, 4 in LIA), progress and saving on the device |
| `estratos` | Strata and sampling plan (RN-AMO-001, RN-AMO-002, RN-AMO-008) |
| `sorteio` | Neighborhoods and block draw; "Do not survey"; printouts (RN-SOR-001 to 004) |
| `consolidado` | What to enter in the consolidated report; zero and empty; validation (RN-CON-001 to 003) |
| `recipientes` | Container types A1 to E (LIRAa Manual, 2013, item 4.6.1) |
| `indices` | IIP, IB, container type index, sample loss and risk (RN-IND-001 to 006) |
| `entrega` | Review and delivery: `.lira`/`.lia` file, PDF and optional submission to the server |
| `organizacoes` | Organizations, active organization, invites and roles ([organizations](organizacoes.md)) |
| `dados` | Where the data is kept (on the device), offline use and care when changing devices |
| `fora-do-brasil` | Use in other countries (F-PAIS-003, F-PAIS-004) |
| `excluir-conta` | Delete account and data ([account](conta.md), F-CONTA-002) |
| `documentos` | Official documents (list below) |

The risk ranges follow the Sistema LIRAa/LIA (RN-IND-006); Help does not attribute them to the manual.

## F-AJU-003 — Official documents

Links checked on 2026-12-01 (they return 200):

- LIRAa Manual, Ministry of Health, 2013:
  <http://bvsms.saude.gov.br/bvs/publicacoes/manual_liraa_2013.pdf>
- National Guidelines for the Prevention and Control of Urban Arboviruses, 2025:
  <https://bvsms.saude.gov.br/bvs/publicacoes/diretrizes_nacionais_arboviroses_urbanas.pdf>
- Sistema LIRAa/LIA (download and instructions), SES-MG:
  <https://vigilancia.saude.mg.gov.br/index.php/liraa-lia/>
- Dengue and *Aedes aegypti* at the Ministry of Health:
  <https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/d/dengue>
- LIRAa Manual in Spanish (Ministry of Health, 2015, copy hosted by SES-MG):
  <https://www.saude.mg.gov.br/wp-content/uploads/2016/03/levantamiento_rapido_indices_aedes_aegypti_liraa-36b.pdf>
- Dengue at PAHO/WHO, in the active language: `https://www.paho.org/pt/topicos/dengue`,
  `/es/temas/dengue`, `/en/topics/dengue`.

## Acceptance criteria

1. The menu has "Help"; the screen opens without internet after the first visit to the app.
2. `/ajuda/recipientes` opens the screen at the containers article.
3. In Spanish, the article titles and texts are in Spanish, and the PAHO link is the `/es/` one.
4. The three languages have the same articles, in the same order (automated test).

## Out of scope (for now)

- Contextual "Help" link in each step (it can use `/ajuda/:artigo` later).
- Search within Help.
