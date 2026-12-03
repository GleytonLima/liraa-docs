# Situação da calculadora em relação às regras

Comparação, feita em 2026-11-28, entre [regras-negocio.md](regras-negocio.md) e a
`liraa-calculadora-typescript` versão 0.0.3 (commit de 2023-04-28). Serve de backlog para alinhar a
implementação às specs. Atualize esta tabela quando uma divergência for resolvida.

**Atualização (2026-11-28):** a versão **0.0.4**, publicada no npm e usada pelo `liraa-app`,
resolve RN-GER-003, RN-TIPO-002, RN-CON-001 a 003, RN-AMO-003, RN-AMO-008 e RN-SOR-001 a 005.

**Atualização (2026-11-28):** a versão **0.0.5** (publicada no npm em 2026-11-30) gera os arquivos
`.lira` e `.lia` (RN-ARQ-001 a 005, `arquivos-svs.ts`).

**Atualização (2026-11-30):** a versão **0.0.6** (publicada no npm em 2026-11-30) traz o fluxo do LIA
(`lia.ts`: `calcularIndicesLIA`; `LevantamentoResumo.gerarLevantamentoResumoLIA`), o risco pelo IIP
em uma função só (`classificarRiscoIIP`) e a perda de RN-IND-004.

**Atualização (2026-12-01):** a versão **0.0.7** traduz críticas, alertas e o PDF de índices
(pt/es/en, ADR-0015); nenhuma regra muda de situação. As referências `arquivo:linha` abaixo são da
versão 0.0.3 e servem como pista; procure pelo nome da função.

Legenda: ✅ conforme · ⚠️ diverge · ❌ não implementado.

## Divergências que mudam resultados

| Regra | Situação | O que a calculadora faz | Onde |
|---|---|---|---|
| RN-GER-001 | ⚠️ *provável* | `Math.round` sobre ponto flutuante binário pode errar casos `x,5` (ex.: `1,005`). | `functions.ts:71-74` |

## Conforme

| Regra | Onde |
|---|---|
| RN-GER-003 | `functions.ts` (`calcularIIP`, `calcularIB`, `classificarEstratosSegundoIIP`), `models.ts` (`Execucao.calcularIIP`) — versão 0.0.4 |
| RN-CON-001 a RN-CON-003 | `critica.ts` (`criticarDadosCampo`) — versão 0.0.4 |
| RN-AMO-003 | `calcularEstimativaImoveisPorQuarteirao` (teto), `Estrato.quantidadeQuarteiroes` digitado — 0.0.4 |
| RN-SOR-001 | `calcularQuarteiraoInicial` (inteiro uniforme, ADR-0010) — 0.0.4 |
| RN-SOR-003, RN-SOR-004 | `calcularBairrosAmostra` (contínuo, truncado, inclui = Q, "Não levantar") — 0.0.4 |
| RN-SOR-005, RN-AMO-008 | `conferirEstrato`, `alertasComposicaoEstrato` — 0.0.4 |
| RN-IND-007 (% por faixa) | O resumo leva o % sem arredondar; o app mostra 1 casa e o `.lira` grava 2 casas, como o oficial (ADR-0010) — 0.0.5 |
| RN-ARQ-001 a RN-ARQ-005 | `arquivos-svs.ts` (`gerarLinhasArquivoLira`, `gerarLinhasArquivoLia`, `codificarArquivoSVS`, `nomeArquivoSVS`, `formatarNumeroSVS`, `codigoIBGESeisDigitos`) — 0.0.5 |
| RN-TIPO-002 | `calcularAmostraLIA` (0.0.4); `calcularIndicesLIA` e `gerarLevantamentoResumoLIA`, sem estratos (fluxo do LIA) — 0.0.6 |
| RN-IND-004 | `RelatorioIndice.calcularPercentualPerda`: vazia (nula) quando inspecionados ≥ programados, nos dois tipos — 0.0.6 |
| RN-IND-005 (LIA) | `calcularIndicesLIA` (`percentuaisPositivos`) — 0.0.6 |
| RN-TIPO-001 | `functions.ts:101-110` |
| RN-AMO-001, RN-AMO-002 | `functions.ts:151-156`, `181-190` |
| RN-AMO-004 a RN-AMO-006 | `functions.ts:181-190`, `198-201`, `222-225` |
| RN-IND-001, RN-IND-002 | `functions.ts:22-32` |
| RN-IND-003 | `functions.ts:81-92` |
| RN-IND-006 | `classificarRiscoIIP` (arredonda antes de comparar, RN-GER-002), usada por `classificarEstratosSegundoIIP` e pelo risco do município no LIA — 0.0.6 |
| RN-IND-007 (IIP e IB municipais) | `models.ts:718-730` |

## Não implementado

| Regra | Observação |
|---|---|
| RN-SOR-002 | Pergunta do número de bairros: substituída pela lista editável de bairros (Fase 2) |
| RN-IND-005 (LIRAa) | % de imóveis positivos por tipo. O PDF imprime contagens absolutas sob o cabeçalho "(%)" (`models.ts:822-825`). No LIA já está implementada (0.0.6). |
| RN-IND-008 | Estatística dos estratos |
| RN-NEC-001 a RN-NEC-003 | Planejamento de necessidades (fora do escopo do TCC) |

## Outros

- O comentário de `calcularQuantidadeQuarteiroesComposicaoAmostra` diz 20% abaixo de 8.100 e
  50% acima; o código faz o contrário, que é o correto (`functions.ts:174-175`).
