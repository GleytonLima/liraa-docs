# Situación de la calculadora respecto a las reglas

Comparación, hecha el 2026-11-28, entre [regras-negocio.md](regras-negocio.md) y
`liraa-calculadora-typescript` versión 0.0.3 (commit del 2023-04-28). Sirve de backlog para alinear
la implementación con las specs. Actualice esta tabla cuando se resuelva una divergencia.

**Actualización (2026-11-28):** la versión **0.0.4**, publicada en npm y usada por `liraa-app`,
resuelve RN-GER-003, RN-TIPO-002, RN-CON-001 a 003, RN-AMO-003, RN-AMO-008 y RN-SOR-001 a 005.

**Actualización (2026-11-28):** la versión **0.0.5** (publicada en npm el 2026-11-30) genera los
archivos `.lira` y `.lia` (RN-ARQ-001 a 005, `arquivos-svs.ts`).

**Actualización (2026-11-30):** la versión **0.0.6** (publicada en npm el 2026-11-30) trae el flujo
del LIA (`lia.ts`: `calcularIndicesLIA`; `LevantamentoResumo.gerarLevantamentoResumoLIA`), el riesgo
por el IIP en una sola función (`classificarRiscoIIP`) y la pérdida de RN-IND-004.

**Actualización (2026-12-01):** la versión **0.0.7** traduce críticas, alertas y el PDF de índices
(pt/es/en, ADR-0015); ninguna regla cambia de situación. Las referencias `arquivo:linha` de abajo
son de la versión 0.0.3 y sirven como pista; busque por el nombre de la función.

Leyenda: ✅ conforme · ⚠️ difiere · ❌ no implementado.

## Divergencias que cambian resultados

| Regla | Situación | Lo que hace la calculadora | Dónde |
|---|---|---|---|
| RN-GER-001 | ⚠️ *probable* | `Math.round` sobre punto flotante binario puede fallar en casos `x,5` (ej.: `1,005`). | `functions.ts:71-74` |

## Conforme

| Regla | Dónde |
|---|---|
| RN-GER-003 | `functions.ts` (`calcularIIP`, `calcularIB`, `classificarEstratosSegundoIIP`), `models.ts` (`Execucao.calcularIIP`) — versión 0.0.4 |
| RN-CON-001 a RN-CON-003 | `critica.ts` (`criticarDadosCampo`) — versión 0.0.4 |
| RN-AMO-003 | `calcularEstimativaImoveisPorQuarteirao` (techo), `Estrato.quantidadeQuarteiroes` digitado — 0.0.4 |
| RN-SOR-001 | `calcularQuarteiraoInicial` (entero uniforme, ADR-0010) — 0.0.4 |
| RN-SOR-003, RN-SOR-004 | `calcularBairrosAmostra` (continuo, truncado, incluye = Q, "No inspeccionar") — 0.0.4 |
| RN-SOR-005, RN-AMO-008 | `conferirEstrato`, `alertasComposicaoEstrato` — 0.0.4 |
| RN-IND-007 (% por rango) | El resumen lleva el % sin redondear; la app muestra 1 decimal y el `.lira` graba 2 decimales, como el oficial (ADR-0010) — 0.0.5 |
| RN-ARQ-001 a RN-ARQ-005 | `arquivos-svs.ts` (`gerarLinhasArquivoLira`, `gerarLinhasArquivoLia`, `codificarArquivoSVS`, `nomeArquivoSVS`, `formatarNumeroSVS`, `codigoIBGESeisDigitos`) — 0.0.5 |
| RN-TIPO-002 | `calcularAmostraLIA` (0.0.4); `calcularIndicesLIA` y `gerarLevantamentoResumoLIA`, sin estratos (flujo del LIA) — 0.0.6 |
| RN-IND-004 | `RelatorioIndice.calcularPercentualPerda`: vacía (nula) cuando inspeccionados ≥ programados, en los dos tipos — 0.0.6 |
| RN-IND-005 (LIA) | `calcularIndicesLIA` (`percentuaisPositivos`) — 0.0.6 |
| RN-TIPO-001 | `functions.ts:101-110` |
| RN-AMO-001, RN-AMO-002 | `functions.ts:151-156`, `181-190` |
| RN-AMO-004 a RN-AMO-006 | `functions.ts:181-190`, `198-201`, `222-225` |
| RN-IND-001, RN-IND-002 | `functions.ts:22-32` |
| RN-IND-003 | `functions.ts:81-92` |
| RN-IND-006 | `classificarRiscoIIP` (redondea antes de comparar, RN-GER-002), usada por `classificarEstratosSegundoIIP` y por el riesgo del municipio en el LIA — 0.0.6 |
| RN-IND-007 (IIP e IB municipales) | `models.ts:718-730` |

## No implementado

| Regla | Observación |
|---|---|
| RN-SOR-002 | Pregunta del número de barrios: sustituida por la lista editable de barrios (Fase 2) |
| RN-IND-005 (LIRAa) | % de inmuebles positivos por tipo. El PDF imprime conteos absolutos bajo el encabezado "(%)" (`models.ts:822-825`). En el LIA ya está implementada (0.0.6). |
| RN-IND-008 | Estadística de los estratos |
| RN-NEC-001 a RN-NEC-003 | Planificación de necesidades (fuera del alcance del TCC) |

## Otros

- El comentario de `calcularQuantidadeQuarteiroesComposicaoAmostra` dice 20% por debajo de 8.100 y
  50% por encima; el código hace lo contrario, que es lo correcto (`functions.ts:174-175`).
