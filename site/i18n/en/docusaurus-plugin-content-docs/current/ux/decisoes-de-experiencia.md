# Experience decisions

- **Updated on:** 2026-12-02
- **Supersedes:** the 2024 app critique and the 2026-11-28 experience plan, which guided the
  rebuild of the screens and remain in the repository history.
- **Basis:** [business rules](../specs/dominio/regras-negocio.md), CEVS-RS materials on the
  real LIRAa/LIA flow and a test with a 44-stratum survey (2026-11-28).

This document records **how the LIRAa App was designed to be used, and why**. The behavior
of each screen is in the [specs](../specs/README.md); the architecture choices, in the
[ADRs](../adr/README.md).

## Goal

LIRAa must be filled in **quickly, without errors and without doubt about the next step**, from the
municipality's registration to the `.lira`/`.lia` file delivered to the regional office.

## Who uses it and where {#quem-usa-e-onde}

The real LIRAa flow has four roles, with a paper form in the middle:

| Role | What they do | Where and with what |
|---|---|---|
| **Municipal coordinator** | Registers the survey, sets up strata and neighborhoods, runs the draw, distributes the blocks, transcribes the consolidated report, reviews and delivers | At the health department, on a **laptop or desktop**; sometimes on a tablet |
| **Vector control agent (ACE)** | Visits the drawn blocks and fills in the paper **Field and Laboratory Bulletin** | In the field, under the sun, on a **phone** with an unstable signal |
| **Laboratory** | Identifies the larvae from the tubes | Lab bench |
| **Regional or state manager** | Receives the `.lira`/`.lia` files and follows up on the municipalities | Desktop |

**Decision:** the person who uses the app the most is the coordinator at the computer. That is why
the main target is the **PC browser**, with the app installable as a PWA, and the phone is the
secondary case ([ADR-0011](../adr/0011-pc-como-alvo-principal-pwa.md)). Each screen is designed
first for a wide screen with keyboard and then adapted to the phone, without becoming a squeezed
version. On Android the app is the same site, installed as a TWA ([ADR-0017](../adr/0017-android-como-twa.md)).

In the app, the roles of an **organization** (owner, manager and agent) say who sends and who sees
the submissions ([organizations](../specs/funcionalidades/organizacoes.md)). They do not need to
match the field-flow roles: a coordinator is usually an owner or manager.

## Principles

1. **A journey, not a form.** The survey is a sequence of steps with a beginning, middle and
   end. The app always shows where the person is and what the next step is
   ([journey](../specs/funcionalidades/jornada.md)).
2. **One thing per screen.** Each step takes up the whole screen; main data is not edited in a
   modal.
3. **The right number at the right time.** Sample, interval, IIP, IB and risk appear **while**
   typing, not afterwards.
4. **Making mistakes is hard, fixing them is easy.** In-field validation with the rule explained;
   nothing destructive without confirmation; nothing blocking without a reason.
5. **Faithful to the official program.** Same terms, same order as the bulletin, same output file
   ([ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md)). The deviations are
   intentional and recorded ([ADR-0010](../adr/0010-desvios-intencionais-do-sistema-oficial.md)).
6. **Works without internet, and says so.** Everything is saved on the device on every change
   ("Saved on this device"). An account is only requested to send and for organizations.
7. **PC first, keyboard first.** Tab and Enter follow the bulletin's order; touch on the phone is
   the secondary case.
8. **Designed for the real volume.** Every list is designed for the largest municipality, not for
   the test example (next section).
9. **In the user's language.** Portuguese, Spanish and English, with instant switching
   ([ADR-0015](../adr/0015-idiomas-com-troca-em-tempo-de-execucao.md)), and the country chosen through
   a profile that makes the method used explicit ([ADR-0016](../adr/0016-perfil-de-pais.md)).

## Real data volume {#volume-real-de-dados}

The 44-stratum test showed that the first screens had been designed for 1 to 5 records.
The orders of magnitude that each screen must support without losing orientation:

| Record | Common case | Worst case | Where it appears |
|---|---|---|---|
| Strata per survey | 1 to 10 | 300 to 500 (state capitals; 8,100 to 12,000 properties per stratum, RN-AMO-008) | Sampling plan, neighborhoods and draw, consolidated report, review |
| Neighborhoods per stratum | 1 to 10 | dozens | Neighborhoods and draw |
| Drawn blocks per stratum | dozens | hundreds | Chips, PDF, share |
| Surveys on the device | 4 to 6 per year | dozens over the years | Home |
| Submissions in the organization dashboard | dozens | thousands | Submissions dashboard, CSV |

Guidelines, detailed in the [volume spec](../specs/funcionalidades/volume.md):

- **List and detail side by side, with independent scrolling** on the PC: the strata list scrolls
  in its own column and the detail stays visible beside it.
- **Actions and totals always in view**: municipality totals and the navigation bar do not depend
  on scrolling the whole list.
- **Search and filter** when there are more than about 10 items, by number or name and by status
  ("Missing data", "With warning", "Outdated random draw").
- **No tabs for strata**: from 5 on, a selector with search or the side list.
- **Keyboard navigation between strata** in the consolidated report, which is the continuous typing
  screen.
- **Bulk actions** where the work repeats, such as pasting the neighborhood list from a
  spreadsheet.

## Information architecture

```
Surveys (home: list on this device)
└── Survey  ← stepper with the status of each step
    1. Registration        municipality, period, total properties → sets LIRAa or LIA
    2. Sampling plan       strata and sample calculation              [LIRAa only]
    3. Neighborhoods/draw  neighborhoods per stratum, draw, printouts [LIRAa only]
    4. Consolidated report transcription of the bulletin, per stratum (or municipality, in LIA)
    5. Review              indices, risk, pending checks
    6. Delivery            .lira/.lia file and sending to the active organization
Organizations              create, invite, roles, active organization
Submissions panel          organization's submissions (owner and manager), filters, CSV
Help                       articles in pt, es and en
```

In **LIA**, steps 2 and 3 do not exist and the registration already shows the percentage and the
scheduled properties (RN-TIPO-002, [LIA flow](../specs/funcionalidades/fluxo-lia.md)).

Each step has a status (`Not started`, `In progress`, `Completed`, `Needs attention`). A
completed step that depends on another one that changed asks for review again, for example when the
blocks of a neighborhood change after the draw.

## Per-screen decisions {#decisões-por-tela}

| Screen | Decision | Why |
|---|---|---|
| Surveys | One card per survey with the municipality highlighted, type, period and progress; button to continue where you left off | Whoever comes back to the app wants to resume, not search |
| Registration | Municipality with search by name; when the properties are entered, the app says right away whether it is LIRAa or LIA | The survey type changes all the following steps |
| Sampling plan | Only properties and blocks are typed per stratum; the rest appears calculated beside them | Fewer fields, fewer errors (RN-AMO-003) |
| Neighborhoods and draw | Neighborhoods in an editable list, with paste from spreadsheet; explicit draw, **locked** once done; blocks in chips; printouts and share | The order of the neighborhoods changes the continuous draw (RN-SOR-003); redoing it by accident would change the field work |
| Consolidated report | Layout that mirrors the Field Bulletin Summary; empty fields (not zero), numeric keypad, Enter moves forward; calculated totals; in-field checks; live IIP, IB and risk | It is the most used screen: continuous transcription from paper |
| Review | Municipality indices highlighted, strata by risk with color **and** text, pending issues with a shortcut to fix | Review before delivering, without hunting for the error |
| Delivery | The `.lira`/`.lia` file does not depend on login or connection; the submission says which organization it goes to | The file is the mandatory delivery; the submission is for following up with the team |
| Submissions dashboard | Opens in the organization's country; filters by region, municipality and year; CSV with all submissions matching the filters | Managers follow up and take the data to a spreadsheet |

## Visual system

- **Padrão Digital de Governo, without the gov.br brand**, with the notice "Not an official system
  of the Brazilian Ministry of Health" ([ADR-0012](../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md)).
  Primary blue `#1351B4`, Raleway typography (free alternative to the standard's Rawline), pill
  buttons.
- **Light theme** as default, readable in the sun.
- **Typography:** 16 px body, labels of at least 14 px, large index numbers.
- **Touch targets** of at least 48 × 48 px; spacing in multiples of 8 px.
- **Label always visible** above the field; the placeholder is only an example.
- **Risk with color, text and icon:** Low (green), Medium (yellow), High (red).
- **Responsive:** designed for 1366 × 768 first, also checked at 375 px wide.
- **Alerts:** the action that denies or cancels comes first; no "Yes/No"; buttons say what they
  do. While an action runs, a small indicator takes the place of the button.

The practical lessons of the standard applied in the code live in the skill
`liraa-app/.claude/skills/padrao-digital-govbr`.

## Accessibility {#acessibilidade}

- WCAG 2.1 AA: 4.5:1 contrast, visible focus, tab order the same as the bulletin's.
- Fields and icon buttons with an accessible name; error messages associated with the field.
- Risk never indicated by color alone.

## What has not yet been validated with users {#o-que-ainda-não-foi-validado-com-usuários}

The decisions above come from official materials and from tests done by the maintainer, not from
tests with coordinators. Still open:

- Who types the consolidated report: the coordinator, from the bulletin summary, or each agent?
- Is there interest in the agent recording the block on the phone, instead of on paper?
- What proportion of municipalities do LIA?
- In other countries, are the method and roles the same ([country profile](../specs/funcionalidades/perfil-pais.md))?

To measure, when there are tests: time to register a survey with 3 strata and 10 neighborhoods
(goal: under 10 min), time to transcribe the consolidated report of one stratum (under 2 min),
tasks completed without help (5 of 5) and SUS questionnaire (75 or more).
