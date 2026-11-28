# Situação da calculadora em relação às regras

Comparação, feita em 2026-11-28, entre [regras-negocio.md](regras-negocio.md) e a
`liraa-calculadora-typescript` versão 0.0.3 (commit de 2023-04-28). Serve de backlog para alinhar a
implementação às specs. Atualize esta tabela quando uma divergência for resolvida.

**Atualização (2026-11-28, Fase 0):** a versão **0.0.4** resolve RN-GER-003 e implementa
RN-CON-001 a RN-CON-003. Ela está commitada, mas **ainda não publicada no npm**; o `liraa-app`
continua na 0.0.3 e usa uma cópia provisória da crítica (`registro-critica.ts`).

Legenda: ✅ conforme · ⚠️ diverge · ❌ não implementado.

## Divergências que mudam resultados

| Regra | Situação | O que a calculadora faz | Onde |
|---|---|---|---|
| RN-AMO-003 | ⚠️ | Arredonda `N/Q` para o inteiro mais próximo, em vez de para cima. Muda `B` e `Qa` quando a parte decimal é menor que 0,5. | `functions.ts:164-167` |
| RN-AMO-003 | ⚠️ | Usa como `Q` a soma dos quarteirões dos bairros, em vez do número digitado para o estrato. | `models.ts:257-262` |
| RN-SOR-001 | ⚠️ | Quarteirão inicial `floor(random × (IA + 0,5)) + 0,5`: sempre termina em ,5. | `sorteioquarteiraoinicial.ts:6-7` |
| RN-SOR-003 | ⚠️ | Cada bairro recomeça no mesmo quarteirão inicial, sem continuar a sequência do bairro anterior. | `functions.ts:119-133` |
| RN-SOR-003 | ⚠️ | Exclui a posição igual ao número de quarteirões do bairro (`<` em vez de `<=`). | `functions.ts:126` |
| RN-SOR-003 | ⚠️ | Arredonda as posições em vez de truncar. | `functions.ts:127` |
| RN-IND-004 | ⚠️ | Perda calculada mesmo com inspecionados ≥ programados: negativa ou `NaN`. | `models.ts:568-573` |
| RN-IND-007 | ⚠️ | % de estratos por faixa sem arredondamento. | `functions.ts` (`classificarEstratosSegundoIIP`) |
| RN-TIPO-002 | ⚠️ | `calcularAmostraLIA` com as faixas de 100%, 33% e 20% existe na 0.0.4 (não publicada); o fluxo do LIA ainda usa estratos no app. | `functions.ts` (`calcularAmostraLIA`) |
| RN-GER-001 | ⚠️ *provável* | `Math.round` sobre ponto flutuante binário pode errar casos `x,5` (ex.: `1,005`). | `functions.ts:71-74` |

## Conforme

| Regra | Onde |
|---|---|
| RN-GER-003 | `functions.ts` (`calcularIIP`, `calcularIB`, `classificarEstratosSegundoIIP`), `models.ts` (`Execucao.calcularIIP`) — versão 0.0.4 |
| RN-CON-001 a RN-CON-003 | `critica.ts` (`criticarDadosCampo`) — versão 0.0.4 |
| RN-TIPO-001 | `functions.ts:101-110` |
| RN-AMO-001, RN-AMO-002 | `functions.ts:151-156`, `181-190` |
| RN-AMO-004 a RN-AMO-006 | `functions.ts:181-190`, `198-201`, `222-225` |
| RN-IND-001, RN-IND-002 (exceto denominador zero) | `functions.ts:22-32` |
| RN-IND-003 | `functions.ts:81-92` |
| RN-IND-006 | `functions.ts:40-42` (equivalente, pois o IIP já chega arredondado a 1 casa) |
| RN-IND-007 (IIP e IB municipais) | `models.ts:718-730` |

## Não implementado

| Regra | Observação |
|---|---|
| RN-SOR-002, RN-SOR-004, RN-SOR-005 | Número de bairros, "Não levantar" e conferência do estrato |
| RN-IND-005 | % de imóveis positivos por tipo. O PDF imprime contagens absolutas sob o cabeçalho "(%)" (`models.ts:822-825`). |
| RN-IND-008 | Estatística dos estratos |
| RN-ARQ-001 a RN-ARQ-004 | Geração dos arquivos `.lira` e `.lia` |
| RN-AMO-008 | Alerta de composição dos estratos |
| RN-NEC-001 a RN-NEC-003 | Planejamento de necessidades (fora do escopo do TCC) |

## Outros

- O comentário de `calcularQuantidadeQuarteiroesComposicaoAmostra` diz 20% abaixo de 8.100 e
  50% acima; o código faz o contrário, que é o correto (`functions.ts:174-175`).
