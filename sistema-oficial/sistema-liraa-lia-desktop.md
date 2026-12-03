# Estudo do Sistema LIRAa/LIA oficial

Análise **estática** do programa oficial, feita em 2026-11-28 para servir de referência das regras
do LIRAa App ([ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md)). O programa
**não foi executado**. As regras resultantes estão em
[specs/dominio/regras-negocio.md](../specs/dominio/regras-negocio.md).

## Versão analisada

| Item | Valor |
|---|---|
| Pacote | "LIRAa-LIA Municípios", distribuído pela SES-MG em <https://vigilancia.saude.mg.gov.br/index.php/liraa-lia/> |
| Arquivo baixado | zip de 7.972.091 bytes, SHA-256 `89f01c6e96497fcf56a76824e626b0950e96a34654027374ed2f95869fdbf7ce` |
| Data dos arquivos | 2020-12-02 |
| Conteúdo | `LIRAa-LIA-Municipios-SETUP.exe`, `LIRAaMunicipios.mdb`, `LIRAaMunicipios.xlsx` |

O executável e o banco **não** são versionados neste repositório.

## Arquitetura do programa

- **Instalador:** Clickteam Install Creator. A carga útil são três fluxos bzip2:
  1. metadados do instalador;
  2. o programa, um executável **Delphi (VCL)** de 50 MB, 32 bits;
  3. o banco **Access (Jet 4)** `LIRAa-LIA-Municipios.mdb`, versão mais nova que o `.mdb` solto no zip.
- **Acesso a dados:** ADO, `Provider=Microsoft.Jet.OLEDB.4.0`. Cada tela usa `TADOTable`/`TADOQuery`.
- **Telas (formulários):** `TFormPrincipal`, `TFormCadastro`, `TFormDadosGerais` (plano amostral,
  definição de quarteirões, necessidades e consolidado do LIRAa), `TFormLIA`, `TFormSVS`
  (geração do arquivo), `TFormEstatistica`, `TFormGraficos`, `TFormCalcNecessidades`,
  `TFormVisualizarBairros`, além de telas de relatório (Rave Reports).

### Tabelas do banco

| Tabela | Uso |
|---|---|
| `Cadastro` | Código IBGE, município, UF, total de imóveis, período (texto livre), ano |
| `PlanoAmostral` | Por estrato: imóveis, tamanho da amostra, quarteirões, estimativa de imóveis/quarteirão, quarteirões da amostra, % amostrado, intervalo, quarteirão inicial |
| `DefinicaoQuart` | Por bairro: estrato, item, bairro, quarteirões, observação, total sorteado, quarteirões a trabalhar |
| `Consolidado` / `TotaisDoConsolidado` | Entrada de campo do LIRAa por estrato e somas |
| `Indices` / `PercentuaisCriadouros` | Índices por estrato e % municipal de criadouros |
| `LIAConsolidado` / `LIAIndices` | Equivalentes para o LIA (sem estrato) |
| `SVS` | Exatamente as colunas do arquivo `.lira` |
| `Necessidades` | Planejamento de recursos |
| `EstadosDoBrasil` / `MunicípiosDoBrasil` | 27 UFs e 5.569 municípios com código IBGE |

Os índices são gravados como texto formatado (`Format('%.1f')`) em campos Double: **todo índice
fica arredondado a 1 casa decimal no banco**, e as comparações seguintes (risco, filtros SQL) usam
o valor arredondado.

## Método

1. Extração dos fluxos bzip2 do instalador.
2. Leitura do `.mdb` com `access-parser` (Python).
3. Conversão dos formulários (recursos `RCDATA` no formato binário `TPF0`) para texto.
4. Localização dos eventos pelas *method tables* do Delphi (nome → endereço) e dos campos pela
   *field table* RTTI (offset → componente).
5. Desmontagem das rotinas com `capstone`, anotando strings, constantes `extended` e chamadas da RTL
   (`Format`, `StrToInt`, `StrToFloat`, `Random`, `Randomize`, `Int`, `InputBox`, `ShowMessage`).

As ferramentas foram scripts descartáveis. Para repetir a análise numa versão nova do programa, os
passos acima bastam.

## Rotinas analisadas

| Rotina (evento) | Endereço | Regras |
|---|---|---|
| `TFormCadastro.DBEditTotalImvMunExit` | `0x6d4368` | RN-TIPO-001, RN-TIPO-002 |
| `TFormDadosGerais.DBEditNumImvEstratoExit` | `0x6c5d10` | RN-AMO-001 |
| `TFormDadosGerais.DBEditNumQuartEstratoExit` | `0x6c5ef0` | RN-AMO-002 a RN-AMO-006, RN-SOR-001, RN-SOR-002 |
| `TFormDadosGerais.DBEditQuartInicialChange` | `0x6c6bd8` | RN-SOR-003 |
| `TFormDadosGerais.SpBtnCalculoQuartClick` | `0x6c6f38` | RN-SOR-003 a RN-SOR-005 |
| `TFormDadosGerais.SpBtnPlanAmostralNovoClick` | `0x6c8ba0` | RN-AMO-007 |
| `TFormDadosGerais.SpBtnCalculoConsolidadoClick` | `0x6c95c4` | RN-CON-001, RN-CON-002, RN-IND-001 a RN-IND-005 |
| `TFormDadosGerais.SpeedButton29Click` ("Gerar dados para SVS") | `0x6cdb90` | RN-IND-006, RN-IND-007, RN-ARQ-001 |
| `TFormDadosGerais.SpeedButton26Click` (Estatísticas) | `0x6cb274` | RN-IND-008 |
| `TFormSVS.SpeedButton1Click` | `0x6c11a4` | RN-ARQ-001 a RN-ARQ-003 |
| `TFormLIA.Button4Click` ("Calcular") | `0x6d18d4` | RN-CON-003, RN-IND-001 a RN-IND-005 |
| `TFormLIA.TabSheet2Show` | `0x6d39e8` | RN-IND-006 |
| `TFormLIA.Button7Click` | `0x6d2f80` | RN-ARQ-004 |
| `TFormCalcNecessidades` (eventos de cálculo) | — | RN-NEC-001 a RN-NEC-003 |

### Rotinas da RTL identificadas

| Endereço | Rotina |
|---|---|
| `0x520844` / `0x5208d8` | `TControl.GetText` / `SetText` |
| `0x41f964` / `0x422070` | `StrToInt` / `StrToFloat` |
| `0x420c24` | `Format` |
| `0x421e1c` | `FloatToStr` |
| `0x404abc` / `0x404ae4` | `Randomize` / `Random(n)` (LCG, multiplicador `0x08088405`) |
| `0x404b58` | `Int` (truncamento) |
| `0x404bf4` / `0x404bb4` | `Ln` / `Exp` |
| `0x4f0524` / `0x4efc04` | `InputBox` / `ShowMessage` |

## Regras refinadas desde a versão de 2024

Em 2024 as regras foram deduzidas observando a tela do programa. Com a análise do código, quatro
delas ficaram mais precisas:

| Regra | Como foi deduzida em 2024 | Como o programa faz |
|---|---|---|
| Duas primeiras linhas do `.lira` | Identificador e quantidade de linhas no arquivo | `ColCount` (sempre `1`) e `RowCount` (sempre `30`) da grade usada para montar o arquivo |
| Sorteio de quarteirões | Recomeça em cada bairro | **Contínuo entre os bairros** do mesmo estrato |
| Imóveis por quarteirão | Arredondado para o inteiro mais próximo | **Arredondado para cima** |
| Quarteirão inicial | Número decimal | **Inteiro** entre 1 e o intervalo amostral |

## Comportamentos do programa oficial que parecem erros

Decididos na [ADR-0010](../adr/0010-desvios-intencionais-do-sistema-oficial.md): o app não os
reproduz, exceto o recálculo de bairro (*provável*), ainda sem decisão. Ver também a
[ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md).

| Comportamento | Onde |
|---|---|
| Bairro com "Não levantar" não repassa o início do sorteio, e o bairro seguinte reaproveita o mesmo início | `SpBtnCalculoQuartClick` |
| O recálculo de um bairro já preenchido não trunca as posições nem atualiza o início do próximo bairro (*provável*) | `0x6c740a` |
| Quarteirão inicial `Random(k) + Random(2)` não é uniforme | `DBEditNumQuartEstratoExit` |
| Percentual de estratos por faixa formatado com `'%1f'` (2 casas), provável erro de digitação de `'%.1f'` | `SpeedButton29Click` |
| Perda no LIA sem proteção: negativa se inspecionados > programados, divisão por zero se programados = 0 | `TFormLIA.Button4Click` |
| Técnicos de laboratório dividem por "dias" duas vezes (*provável*) | `TFormCalcNecessidades` |
| A validação do estrato só avisa quando o total sorteado passa do previsto, nunca quando fica abaixo | `SpBtnCalculoQuartClick` |
