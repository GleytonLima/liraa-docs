# Feature: languages (Portuguese, Spanish and English)

- **Status:** Implemented (2026-12-01) in `liraa-app` and in calculator 0.0.7, published on npm on
  2026-12-01. Glossary (F-IDI-004) pending review.
- **Basis:** [ADR-0015](../../adr/0015-idiomas-com-troca-em-tempo-de-execucao.md);
  [ADR-0003](../../adr/0003-app-ionic-angular-offline-first.md) (offline);
  [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (messages in the calculator).

## F-IDI-001 — Choosing the language

The app speaks **Portuguese (pt-BR)**, **Spanish (es)** and **English (en)**.

1. On first launch, the app uses the browser language: starts with `es` → Spanish; starts with
   `en` → English; anything else → Portuguese.
2. The side menu has the **Language** selector, with each option written in its own language
   ("Português", "Español", "English"). The switch takes effect immediately, without reloading and without internet, and
   is saved on the device.
3. The page `lang` attribute follows the language (`pt-BR`, `es`, `en`), for screen readers.

**Acceptance criteria**

1. With the browser in Spanish and nothing saved, the list opens with "Levantamientos".
2. Switching to English in the menu changes the open screen immediately; after reloading, it stays in English.
3. Without internet, switching languages works.

## F-IDI-002 — What is translated

| Part | Translated? | Where the translation lives |
|---|---|---|
| Screens, buttons, notices, alerts, modals | Yes | `liraa-app/src/app/i18n/textos/<área>.ts` |
| Calculator validations and alerts | Yes | `liraa-calculadora-typescript` (`idioma` parameter) |
| Indices PDF | Yes | `liraa-calculadora-typescript` (`gerarRelatorioExecucao`) |
| Draw printouts | Yes | `liraa-app` (`impressos-sorteio.ts`, [F-IMP-004](impressos-do-sorteio.md)) |
| Content of the `.lira` / `.lia` files | **No** | Format of the official program ([arquivos-svs](arquivos-svs.md)) |
| Names of municipalities, UF, typed neighborhoods | No | Data |
| Submission to the server (`LevantamentoResumo`) | No | Fields and values of the API contract |

**Acceptance criteria**

1. In English, the consolidated report of an LIA with no inspected properties shows "Enter the number of
   properties inspected." (validation coming from the calculator).
2. In any language, the downloaded `.lia` is identical, byte for byte, to the one generated in Portuguese.
3. The three translation files have the same keys (automated test).

## F-IDI-003 — Numbers and dates

Numbers and dates follow the active language: `pt-BR` and `es` use a decimal comma (`2,0`); `en` uses a period
(`2.0`). Dates: `02/11/2026` in `pt-BR` and `es`, `11/02/2026` in `en`. What is stored (ISO
`2026-11-02`, numbers) does not change.

## F-IDI-004 — Glossary

Technical terms follow the usual PAHO/WHO terminology. **Certainty: probable** — review with people
working in entomological surveillance in Spanish- and English-speaking countries before publicizing.

| Português | Español | English |
|---|---|---|
| LIRAa (Levantamento Rápido de Índices para *Aedes aegypti*) | LIRAa (Levantamiento Rápido de Índices para *Aedes aegypti*) | LIRAa (Rapid Survey of *Aedes aegypti* Indices) |
| LIA (Levantamento de Índice Amostral) | LIA (Levantamiento de Índices por Muestreo) | LIA (Sample Index Survey) |
| Levantamento | Levantamiento | Survey |
| IIP — Índice de Infestação Predial | IV — Índice de Vivienda | HI — House Index |
| IB — Índice de Breteau | IB — Índice de Breteau | BI — Breteau Index |
| ITR — Índice por Tipo de Recipiente | ITR — Índice por Tipo de Recipiente | CTI — Container Type Index |
| Cadastro (etapa) | Registro | Registration |
| Estrato | Estrato | Stratum (pl. strata) |
| Bairro | Barrio | Neighborhood |
| Quarteirão | Manzana | Block |
| Imóvel | Inmueble | Property |
| Imóveis inspecionados | Inmuebles inspeccionados | Properties inspected |
| Terreno baldio | Terreno baldío | Vacant lot |
| Recipiente | Recipiente | Container |
| Pontos estratégicos | Puntos estratégicos | Strategic points |
| Plano amostral | Plan de muestreo | Sampling plan |
| Sorteio | Sorteo | Random draw |
| Consolidado | Consolidado | Summary |
| Perda (na amostra) | Pérdida (en la muestra) | Loss (in the sample) |
| Risco Baixo / Médio / Alto | Riesgo Bajo / Medio / Alto | Low / Medium / High risk |
| Revisão | Revisión | Review |
| Entrega | Entrega | Delivery |
| Vigilância estadual | Vigilancia estatal | State surveillance |

The acronyms change with the language (IIP → IV → HI), but the value is the same calculation (RN-IND-001).
