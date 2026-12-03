# Regras de negócio do LIRAa e do LIA

Fonte de verdade das regras de cálculo do LIRAa App. Convenções de IDs e rastreabilidade em
[specs/README.md](../README.md).

**Fontes:**

- **MS-2013** — Manual do LIRAa, Ministério da Saúde, 2013.
- **MS-2025** — Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas, 2025.
- **CEVS-RS** — *Dúvidas frequentes LIRAa/LIA* e *Instruções para uso do Sistema LIRAa/LIA*.
- **SIS** — Sistema LIRAa/LIA oficial, versão de 2020-12-02, pelo estudo do programa
  ([evidências](../../sistema-oficial/sistema-liraa-lia-desktop.md)). Quando o manual é omisso,
  **SIS** é a referência ([ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md)).

**Certeza:** *confirmado* = lido no código ou norma; *provável* = inferido.

**Desvios do programa oficial:** onde o LIRAa App faz diferente do programa oficial, a regra diz
isso numa **Observação/Nota** e o desvio está listado na
[ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md).

**Notação:** `round(x, d)` é o arredondamento decimal a `d` casas usado pelo `Format('%.{d}f')`
do Delphi (ver RN-GER-001). `N` = imóveis, `Q` = quarteirões.

---

## GER — Regras gerais

### RN-GER-001 — Arredondamento

Valores exibidos e gravados são arredondados com `round(x, d)`, metade para longe do zero.
Índices e percentuais usam 1 casa; contagens de imóveis e quarteirões usam 0 casas.

- **Fonte:** SIS (uso de `Format('%.0f')` e `Format('%.1f')`). **Certeza:** confirmado para as casas;
  *provável* para o critério de desempate (metade para longe do zero), a ser validado com casos
  `x,5`.

### RN-GER-002 — Índices arredondados antes de comparar

Toda comparação com índice (faixas de risco, filtros) usa o índice **já arredondado** a 1 casa.

- **Fonte:** SIS (índices gravados como texto `%.1f` e relidos). **Certeza:** confirmado.

### RN-GER-003 — Denominador zero

Quando o denominador de um índice é zero, o índice **por estrato** fica vazio (nulo) e o índice
**municipal** vale `0`. Nunca exibir `Infinity` ou `NaN`.

- **Fonte:** SIS. **Certeza:** confirmado (LIRAa); no LIA o programa oficial não protege todos os
  casos, e a regra vale também para o LIA.

---

## TIPO — LIRAa ou LIA

### RN-TIPO-001 — Escolha do tipo de levantamento

O tipo é decidido pelo total de imóveis do município informado no cadastro:

| Total de imóveis | Tipo |
|---|---|
| `N >= 2000` | LIRAa |
| `N < 2000` | LIA |

Mensagens: "Deve ser realizado o LIRAa" ou "Deve ser feito o LIA, com pesquisa de X% dos imóveis".

- **Fonte:** SIS (`DBEditTotalImvMunExit`), CEVS-RS. **Certeza:** confirmado.
- **Exemplos:** 1999 → LIA; 2000 → LIRAa.

### RN-TIPO-002 — Amostra do LIA

No LIA não há estratos, bairros nem sorteio. A amostra é uma fração dos imóveis, distribuída por
todo o território urbano:

| Total de imóveis | % inspecionado | Regra prática | Imóveis programados |
|---|---|---|---|
| `N <= 400` | 100% | inspecionar todos | `N` |
| `400 < N <= 1500` | 33% | faz um, pula dois | `round(N × 33 / 100, 0)` |
| `1500 < N < 2000` | 20% | faz um, pula quatro | `round(N × 20 / 100, 0)` |

- **Fonte:** SIS (`DBEditTotalImvMunExit`), CEVS-RS. **Certeza:** confirmado.
- **Exemplos:** 400 → 400; 1000 → 330; 1600 → 320.

---

## AMO — Plano amostral do LIRAa (por estrato)

### RN-AMO-001 — Tamanho da amostra

```
n0 = N < 8100 ? 250 : 450
n  = round(n0 / (1 + n0 / N), 0)
```

onde `N` é o número de imóveis do estrato.

- **Fonte:** MS-2013 (correção para população finita, n0 = 450), CEVS-RS e SIS (n0 = 250 abaixo de
  8.100). **Certeza:** confirmado.
- **Exemplos:** 500 → 167; 2000 → 222; 8099 → 243; 8100 → 426; 12000 → 434.

### RN-AMO-002 — Fração de imóveis inspecionados no quarteirão

Nos quarteirões sorteados, inspeciona-se 50% dos imóveis se `N < 8100` (faz um, pula um) e 20%
se `N >= 8100` (faz um, pula quatro). O divisor correspondente é `d = 2` ou `d = 5`.

- **Fonte:** MS-2013, CEVS-RS, SIS. **Certeza:** confirmado.

### RN-AMO-003 — Estimativa de imóveis por quarteirão

`Q` é o número de quarteirões do estrato **digitado pelo usuário**.

```
B = ceil(round(N / Q, 2))
```

O arredondamento é sempre **para cima** (16,3 → 17; 16,0 → 16).

- **Fonte:** SIS (`DBEditNumQuartEstratoExit`). **Certeza:** confirmado.

### RN-AMO-004 — Quarteirões que comporão a amostra

```
Qa = round(n / (B / d), 0)
```

- **Fonte:** MS-2013, SIS. **Certeza:** confirmado.
- **Exemplo (MS-2013):** N = 9000, Q = 350 → n = 429, B = 26, Qa = round(429 / 5,2) = 83.

### RN-AMO-005 — Percentual de quarteirões amostrados

`%Q = round(Qa × 100 / Q, 1)`.

- **Fonte:** SIS. **Certeza:** confirmado.

### RN-AMO-006 — Intervalo amostral

`IA = round(Q / Qa, 5)`.

- **Fonte:** MS-2013, SIS. **Certeza:** confirmado.
- **Exemplo (MS-2013):** 350 / 83 = 4,21687.

### RN-AMO-007 — Estratos e imóveis programados

Estratos são numerados sequencialmente a partir de 1. Os imóveis programados de cada estrato são
o tamanho da amostra `n` (RN-AMO-001). O total programado do município é a soma dos estratos.

- **Fonte:** SIS. **Certeza:** confirmado (numeração: *provável*).

### RN-AMO-008 — Composição recomendada dos estratos

Estratos devem ter entre 8.100 e 12.000 imóveis (ideal ≈ 9.000). Áreas isoladas ou restantes podem
formar estratos de 2.000 a 8.100 imóveis. Pontos estratégicos não entram na contagem. O programa
oficial **não valida** esses limites; o LIRAa App deve apenas **alertar**.

- **Fonte:** MS-2013, CEVS-RS. **Certeza:** confirmado (norma); o alerta é decisão do LIRAa App.

---

## SOR — Sorteio de quarteirões (por estrato)

### RN-SOR-001 — Quarteirão inicial

O quarteirão inicial `IC` é um **inteiro** sorteado entre 1 e `round(IA, 0)`.

- **Fonte:** SIS (`IC = Random(round(IA)) + Random(2)`, com 0 virando 1). **Certeza:** confirmado.
- **Observação:** o MS-2013 fala em início casual decimal entre 0 e IA (ex.: 0,70). O programa
  oficial usa inteiro e uma distribuição não uniforme. O LIRAa App adota inteiro **uniforme** em
  `[1, round(IA, 0)]`; desvio registrado no estudo do sistema oficial.

### RN-SOR-002 — Número de bairros do estrato

Antes do sorteio, o usuário informa quantos bairros compõem o estrato. Os bairros são cadastrados
em ordem (item 1, 2, ...) com nome e número de quarteirões.

- **Fonte:** SIS (pergunta "Informe o número de bairros a serem computados neste estrato").
  **Certeza:** confirmado.

### RN-SOR-003 — Sorteio sistemático contínuo entre bairros

Os quarteirões de cada bairro são numerados a partir de 1. O sorteio percorre os bairros na ordem
de cadastro, como se fossem uma sequência única, e a sobra de um bairro vira o início do seguinte:

```
inicio = IC
para cada bairro (na ordem), com Qb quarteirões:
    se inicio > Qb:
        bairro sem quarteirões sorteados  (ver RN-SOR-004)
        inicio = inicio − Qb              (LIRAa App; ver nota)
        continue
    sorteados = [inicio]
    cur = inicio
    repetir:
        cur = cur + IA
        se cur <= Qb: sorteados.append(trunc(cur))
    até cur > Qb
    inicio = round(cur − Qb, 0); se inicio == 0: inicio = 1
```

As posições são **truncadas** (parte inteira) e a posição igual ao número de quarteirões do
bairro **é incluída**.

- **Fonte:** SIS (`SpBtnCalculoQuartClick`). **Certeza:** confirmado.
- **Exemplo (TCC):** estrato com 30 quarteirões, Qa = 3, IA = 10, IC = 4.
  Bairro A (20): 4, 14 → sobra 24 − 20 = 4. Bairro B (10): 4.
- **Nota:** quando `inicio > Qb`, o programa oficial **não** desconta o bairro e o próximo bairro
  reaproveita o mesmo início (comportamento tratado como erro; ver o estudo do sistema oficial). O LIRAa App
  desconta `Qb`, mantendo a amostragem sistemática contínua.

### RN-SOR-004 — Bairro sem quarteirão sorteado

Um bairro sem quarteirões sorteados recebe a observação **"Não levantar"** e total 0. Os demais
recebem "Quarteirões a trabalhar" e a lista de quarteirões.

- **Fonte:** SIS. **Certeza:** confirmado.

### RN-SOR-005 — Conferência do estrato

Depois de cadastrados todos os bairros, a soma dos quarteirões dos bairros deve ser igual a `Q`
(RN-AMO-003) e o total sorteado deve ser próximo de `Qa`. O LIRAa App alerta nos dois sentidos
(acima e abaixo).

- **Fonte:** SIS (mensagem "Total de quarteirões a inspecionar no estrato é diferente do n° de
  quarteirões que comporão a amostra. Redigite os bairros com os respectivos números corretos de
  quarteirões"; o programa só alerta quando o total passa de `Qa`). **Certeza:** confirmado; o
  alerta para menos é decisão do LIRAa App.

---

## CON — Consolidado (dados de campo)

### RN-CON-001 — Totais por estrato

```
ImoveisAegTotal = ImoveisAegTB + ImoveisAegOutros
ImoveisAlbTotal = ImoveisAlbTB + ImoveisAlbOutros
DepositosAegTotal = A1 + A2 + B + C + D1 + D2 + E
```

O total de depósitos com *Ae. albopictus* é digitado (sem classificação por tipo).

- **Fonte:** SIS. **Certeza:** confirmado.

### RN-CON-002 — Crítica do LIRAa (por estrato)

```
se (DepositosAegTotal + DepositosAlbTotal) >= (ImoveisAegTotal + ImoveisAlbTotal): "OK!"
senão: "Verifique!"
```

- **Fonte:** SIS (`SpBtnCalculoConsolidadoClick`). **Certeza:** confirmado.
- **Observação:** a crítica do LIRAa soma as duas espécies, enquanto a do LIA (RN-CON-003) é por
  espécie. O LIRAa App aplica **as duas verificações** no LIRAa: a combinada, como o oficial, e a
  por espécie, como alerta.

### RN-CON-003 — Crítica do LIA (por espécie)

Para cada espécie (aegypti e albopictus):

```
se Imoveis == 0 e Depositos > 0: "Verifique!"
se Imoveis > 0 e Depositos < Imoveis: "Verifique!"
```

Senão, "OK!". Com "Verifique!", os índices não são calculados. Todos os campos são obrigatórios.

- **Fonte:** SIS (`TFormLIA.Button4Click`). **Certeza:** confirmado.

---

## IND — Índices e risco

Para um estrato (LIRAa) ou para o município (LIA), com `Insp` = imóveis inspecionados e
`Prog` = imóveis programados. Todos com `round(x, 1)` e RN-GER-003.

### RN-IND-001 — Índice de Infestação Predial (IIP)

`IIP = ImoveisTotal / Insp × 100`, para aegypti e para albopictus.

- **Fonte:** MS-2013, SIS. **Certeza:** confirmado.

### RN-IND-002 — Índice de Breteau (IB)

`IB = DepositosTotal / Insp × 100`, para aegypti e para albopictus.

- **Fonte:** MS-2013, SIS. **Certeza:** confirmado.

### RN-IND-003 — Índice por Tipo de Recipiente (ITR)

`ITR_X = Deposito_X / DepositosAegTotal × 100`, para X em A1, A2, B, C, D1, D2, E (só aegypti).
No município (LIRAa), o percentual usa as somas de todos os estratos.

- **Fonte:** MS-2013, SIS. **Certeza:** confirmado.

### RN-IND-004 — Perda na amostra

`Perda = (Prog − Insp) / Prog × 100`, e **vazio** se `Insp >= Prog`.

- **Fonte:** SIS (LIRAa). **Certeza:** confirmado. No LIA o programa oficial não protege o cálculo
  (perda negativa possível); o LIRAa App aplica a mesma regra do LIRAa.

### RN-IND-005 — Percentuais de imóveis positivos por tipo

`%TB = ImoveisTB / Insp × 100` e `%Outros = ImoveisOutros / Insp × 100`, por espécie.

- **Fonte:** SIS. **Certeza:** confirmado.

### RN-IND-006 — Classificação de risco pelo IIP

Sobre o IIP de *Ae. aegypti* arredondado (RN-GER-002):

| IIP | Risco |
|---|---|
| `<= 0,9` | Baixo |
| `1,0 a 3,9` | Médio |
| `>= 4,0` | Alto |

Aplica-se a cada estrato (LIRAa), ao município no LIA e ao município na tela de estatística.

- **Fonte:** SIS, MS-2013. **Certeza:** confirmado.

### RN-IND-007 — Índices municipais do LIRAa

Os índices do município são **razões das somas**, não médias dos estratos:

```
IIP_mun = Σ ImoveisAegTotal / Σ Insp × 100     (idem albopictus)
IB_mun  = Σ DepositosAegTotal / Σ Insp × 100   (idem albopictus)
```

Contagem de estratos por faixa de risco (RN-IND-006): `N_faixa` e
`%_faixa = N_faixa / total de estratos × 100`, com 1 casa.

- **Fonte:** SIS (`SpeedButton29Click`). **Certeza:** confirmado.
- **Observação:** o programa oficial formata `%_faixa` com 2 casas por um provável erro de
  digitação (`'%1f'`); o LIRAa App usa 1 casa **nas telas**. No arquivo `.lira` (RN-ARQ-001) o
  app mantém as 2 casas, porque o arquivo segue o oficial (ADR-0010).

### RN-IND-008 — Estatística dos estratos

Para o IIP e para o IB dos estratos (aegypti), com `n` estratos:

```
média    = Σx / n
variância = (Σx² − (Σx)² / n) / (n − 1)        (0 se n <= 1)
desvio   = sqrt(variância)                     (0 se variância <= 0)
CV       = desvio / média × 100                (0 se média = 0)
```

Todos com 1 casa. O risco do município usa o IIP municipal (RN-IND-007) e as faixas de RN-IND-006.

- **Fonte:** SIS (`SpeedButton26Click` → `TFormEstatistica`). **Certeza:** confirmado.
- **Observação:** o programa calcula o desvio a partir da variância **já arredondada**; o LIRAa App
  usa a variância sem arredondar.

---

## ARQ — Arquivos para a SVS

### RN-ARQ-001 — Layout do arquivo `.lira` (LIRAa)

Arquivo de texto com **32 linhas**, um valor por linha:

| Linha | Conteúdo |
|---|---|
| 1 | `1` (constante) |
| 2 | `30` (constante) |
| 3 | Nome do município |
| 4 | UF |
| 5 | IIP aegypti (RN-IND-007) |
| 6 | IB aegypti (RN-IND-007) |
| 7 / 8 | Estratos de baixo risco: nº / % |
| 9 / 10 | Estratos de médio risco: nº / % |
| 11 / 12 | Estratos de alto risco: nº / % |
| 13–26 | Criadouros A1, A2, B, C, D1, D2, E: nº e % de cada (RN-IND-003, municipal) |
| 27 | Período de execução (texto do cadastro) |
| 28 | Código IBGE do município |
| 29 | IIP albopictus |
| 30 | IB albopictus |
| 31–32 | vazias |

- **Fonte:** SIS (`TFormSVS.SpeedButton1Click`), exemplo real `Alvarães-AM.lira`. **Certeza:**
  confirmado.
- **Observação:** as linhas 1 e 2 são o número de colunas e de linhas da grade usada pelo programa
  para montar o arquivo. Em 2024, deduzidas pela tela, foram lidas como identificador e
  quantidade de linhas.

### RN-ARQ-002 — Codificação do arquivo

Windows-1252 (ANSI), quebra de linha CRLF, sem BOM. Números decimais com **vírgula**.

- **Fonte:** exemplo real (`ã` = `0xE3`, CRLF). **Certeza:** confirmado para codificação e quebra de
  linha; *provável* para a vírgula (o exemplo só tem inteiros e o programa usa o separador do
  Windows em português).

### RN-ARQ-003 — Nome do arquivo

`<Município>-<UF>.lira` ou `<Município>-<UF>.lia`, com o nome do município como no cadastro
(ex.: `Alvarães-AM.lira`).

- **Fonte:** SIS, CEVS-RS. **Certeza:** confirmado.

### RN-ARQ-004 — Layout do arquivo `.lia` (LIA)

Igual ao `.lira` **sem as 6 linhas de risco**:

| Linha | Conteúdo |
|---|---|
| 1 / 2 | `1` / `30` |
| 3 / 4 | Município / UF |
| 5 / 6 | IIP / IB aegypti |
| 7–20 | Criadouros A1…E: nº e % (ITR) |
| 21 / 22 | Período / Código IBGE |
| 23 / 24 | IIP / IB albopictus |
| 25–32 | vazias |

- **Fonte:** SIS (`TFormLIA.Button7Click`). **Certeza:** confirmado.

### RN-ARQ-005 — Código IBGE no arquivo

O código do município vai com **6 dígitos**, sem o dígito verificador: com 7 dígitos,
`trunc(código / 10)` (ex.: `1300029` → `130002`).

- **Fonte:** exemplo real `Alvarães-AM.lira` (`130002`) e cadastro de municípios do app
  (`1300029`). **Certeza:** confirmado para o exemplo.

---

## NEC — Planejamento de necessidades

Funcionalidade fora do escopo do TCC (2024), registrada para completude.

Entradas digitadas (valores de convenção entre parênteses, **não** fixos no programa): rendimento
de imóveis por agente por dia `R` (25), exames de larva por hora por técnico `EL` (100), média de
larvas por tubito `ML` (10), horas de trabalho `H` (6). `S` = soma dos imóveis programados.

### RN-NEC-001 — Agentes ou dias

- Informando os dias `D`: `Agentes = round(S / R / D, 0)`.
- Informando os agentes `A`: `Dias = round(S / R / A, 0)`.
- `Supervisores = round(Agentes / 10, 0)`.

### RN-NEC-002 — Laboratório

```
TubitosPorHora = EL / ML
TubitosPorDia  = TubitosPorHora × H
Tecnicos       = round((S / 10) / TubitosPorDia / Dias, 0); se 0, então 1
```

- **Observação:** em um dos ramos o programa oficial divide por `Dias` duas vezes (*provável* erro);
  o LIRAa App usa a fórmula acima.

### RN-NEC-003 — Material

`BoletinsDiarios = Dias × Agentes × 2` e `Tubitos = Dias × 5 × Agentes`.

- **Fonte (NEC):** SIS (`TFormCalcNecessidades`), CEVS-RS. **Certeza:** confirmado, salvo onde
  indicado.
