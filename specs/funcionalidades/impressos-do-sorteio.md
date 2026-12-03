# Funcionalidade: impressos do sorteio (relação de quarteirões e folha de campo)

- **Status:** Implementada no `liraa-app` (2026-11-28). `gerarRelatorioSorteioAmostra` marcado como
  obsoleto desde a 0.0.5 da calculadora; ainda presente na 0.0.7.
- **Base:** [plano e sorteio](plano-e-sorteio.md) F-SOR-003 ("Baixar PDF");
  [estudo do sistema oficial](../../sistema-oficial/sistema-liraa-lia-desktop.md);
  manual do LIRAa (Ministério da Saúde, 2013), seções 4.3, 5 e 6.1 e Anexo III;
  [ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md) (sistema oficial como referência);
  [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (cálculo na biblioteca).
- **Regras de domínio:** RN-SOR-003 (sorteio contínuo), RN-SOR-004 ("Não levantar"),
  RN-AMO-002 (fração inspecionada no quarteirão: 50% ou 20%).

## Contexto

**O que o sistema oficial faz.** Na tela "Definição de quarteirões", o botão **Imprimir** tem duas
opções: "todos os bairros do estrato atual" ou "o bairro atual". A impressão traz estrato, bairro,
quarteirões, quarteirões a trabalhar e os quarteirões sorteados (tabela `DefinicaoQuart`). O manual
diz para que serve: **facilitar a distribuição dos supervisores e agentes**. O PDF atual do app
(`gerarRelatorioSorteioAmostra`, na calculadora) segue essa impressão.

**O que o agente leva para a rua.** O formulário oficial de campo é o **Boletim de Campo e
Laboratório (BCL)**, do Anexo III do manual: uma linha por imóvel visitado (quarteirão, imóvel,
trabalhado, fechado ou recusado, recipientes com foco). O app não substitui o BCL.

**O que falta.** Nem o sistema oficial nem o manual têm uma folha para o supervisor e o agente
controlarem **quais quarteirões sorteados já foram feitos**. Não há modelo público. Hoje isso é
feito à mão sobre a relação impressa.

**Defeitos do PDF atual:**

1. Quebra número no meio da célula ("103,1" numa linha e "07" na outra).
2. Imprime os estratos com **sorteio desatualizado** (F-SOR-002), cujos números não valem mais.
3. Nome "Liraa App", título "Sorteio Quarteirões", cabeçalho verde-água fora do Padrão Digital
   ([ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md)).
4. Não diz a regra de campo (quantos imóveis inspecionar no quarteirão) nem quando o sorteio foi feito.
5. É gerado dentro da biblioteca de cálculo: cada ajuste visual exige publicar uma versão nova dela.

## F-IMP-001 — Relação de quarteirões sorteados

Mesmo conteúdo e finalidade da impressão oficial (distribuir o trabalho), corrigida.

- **Título:** "Relação de quarteirões sorteados". Cabeçalho com "LIRAa", município – UF, período,
  tipo (LIRAa) e a data e hora da geração.
- **Uma seção por estrato:** "Estrato N", imóveis, quarteirões da amostra, quarteirão inicial,
  data e hora do sorteio e a regra de campo ("Inspecionar 20% dos imóveis de cada quarteirão: faz
  um, pula quatro", ou 50% / "faz um, pula um", conforme RN-AMO-002).
- **Tabela por bairro, na ordem do sorteio:** bairro, quarteirões do bairro, quarteirões a
  trabalhar e os quarteirões sorteados. Os números são separados por vírgula e espaço e **nunca se
  partem**: a quebra de linha só acontece entre números.
- Bairro sem quarteirões sorteados mostra **"Não levantar"** (RN-SOR-004).
- Estrato **não sorteado** ou com **sorteio desatualizado** não entra com números: aparece só a
  linha "Estrato N — sorteio pendente" (ou "desatualizado: refazer o sorteio"), para ninguém usar
  quarteirões que não valem.
- Retrato (A4), Padrão Digital: texto escuro sobre branco, cabeçalho de tabela azul-escuro,
  fonte sem serifa com pelo menos 10 pt; rodapé "Página X de Y".

**Critérios de aceite:**

1. Com o quarteirão 107 num bairro, "107" aparece inteiro numa única linha do PDF.
2. Um estrato com sorteio desatualizado não mostra nenhum número de quarteirão.
3. O cabeçalho tem "LIRAa", o município e o período; o estrato traz o quarteirão inicial e a regra
   de campo.

## F-IMP-002 — Folha de campo do estrato

Para o supervisor distribuir os quarteirões e o agente marcar o que já fez. Complementa o BCL:
a folha controla **quarteirões**; o BCL registra **imóveis**.

- **Uma folha (ou mais) por estrato,** começando em página nova.
- **Cabeçalho:** "Folha de campo — Estrato N", município – UF, período, quarteirão inicial, a regra
  de campo (como na F-IMP-001) e linhas para "Supervisor" e "Agente(s)".
- **Por bairro, na ordem do sorteio:** título com o nome do bairro e quantos quarteirões trabalhar;
  depois **uma linha por quarteirão sorteado**, com as colunas:

  | Feito | Quarteirão | Agente | Data | Imóveis visitados | Observação |
  |---|---|---|---|---|---|
  | ☐ | 2 | | | | |

  - "Feito" é um quadrado para marcar à mão; os demais campos ficam em branco para preencher.
  - Linhas com pelo menos 8 mm de altura, para escrever à mão.
- Bairro **"Não levantar"** aparece com o nome e o aviso "Não levantar: nenhum quarteirão sorteado",
  sem linhas.
- Quando a tabela de um bairro passa de página, o cabeçalho das colunas e o nome do bairro
  ("Centro — continuação") se repetem.
- **No fim do estrato, quadro de conferência:** quarteirões a trabalhar no estrato, espaço para
  "feitos" e "faltam", e "Conferido por ________ em ___/___/_____".
- Mesmas regras de estrato não sorteado ou desatualizado da F-IMP-001: a folha desse estrato não é
  gerada, e o app avisa quais ficaram de fora.

**Critérios de aceite:**

1. Um estrato de 83 quarteirões sorteados em 4 bairros gera 83 linhas de quarteirão, agrupadas
   nos 4 bairros, na ordem do sorteio, mais o quadro de conferência.
2. Ao passar de página no meio de um bairro, a página seguinte repete o cabeçalho das colunas e o
   nome do bairro com "— continuação".
3. Um bairro "Não levantar" aparece sem linhas, com o aviso.

## F-IMP-003 — Onde baixar e o que entra

Na etapa 3 (bairros e sorteio), no lugar do botão "Baixar PDF":

- **"Baixar relação"** e **"Baixar folha de campo"**, cada um com a escolha **"Este estrato"** ou
  **"Todos os estratos sorteados"** (como as duas opções do sistema oficial).
- Os botões ficam desabilitados enquanto não houver nenhum estrato sorteado válido.
- Ao gerar "todos", se algum estrato estiver pendente ou desatualizado, o app avisa quantos e quais
  ficaram de fora ("Estratos 4 e 7 ficaram de fora: sorteio desatualizado").
- O arquivo tem um nome que diz o que é: `relacao-quarteiroes-alvaraes-am-2026-11.pdf`,
  `folha-campo-estrato-1-alvaraes-am-2026-11.pdf` (sem acentos, município e mês do período).
- **"Compartilhar lista"** (texto) continua como está (F-SOR-003).

**Critério de aceite:** com 3 estratos, sendo 1 desatualizado, "Todos os estratos sorteados" gera
o PDF com 2 estratos e avisa que o terceiro ficou de fora.

## F-IMP-004 — Geração no app

- Os PDFs passam a ser gerados no **app** (`jspdf` e `jspdf-autotable`, que o app já usa), a partir
  dos dados do sorteio (`dadosAmostra`) e das funções de situação (`situacaoSorteio`) de
  `estratos.ts`. Impressão é apresentação, não regra de cálculo: fica fora da biblioteca
  ([ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md)).
- A regra de campo (50% ou 20%) e o quarteirão inicial vêm da calculadora (RN-AMO-002, RN-SOR-001),
  como já acontece no resumo do plano.
- `gerarRelatorioSorteioAmostra` da calculadora fica marcado como obsoleto na próxima versão e sai
  depois que o app deixar de usá-lo.

## Fora do escopo

- **Marcar quarteirões feitos dentro do app** (lista de conferência digital, sincronizada entre
  agentes): depende de validar a demanda com coordenadores
  ([decisões de experiência](../../ux/decisoes-de-experiencia.md#o-que-ainda-não-foi-validado-com-usuários)).
- Gerar ou imprimir o **BCL**: é formulário oficial do Ministério da Saúde e continua sendo usado
  como está.
- Mapa ou croqui dos quarteirões ([ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md)).

## Plano de implementação (concluído em 2026-11-28)

1. `liraa-app/src/app/levantamento/impressos-sorteio.ts`: funções puras que montam o conteúdo das
   duas impressões (seções, tabelas, avisos) a partir dos estratos, com testes; e a geração do PDF
   com `jspdf-autotable` (`didParseCell` para não partir números, cabeçalho repetido por página).
2. Etapa 3: trocar "Baixar PDF" por "Baixar relação" e "Baixar folha de campo", com a escolha do
   escopo e o aviso dos estratos de fora.
3. Testes: números sem quebra (texto das células), estratos desatualizados fora, 83 linhas em
   4 bairros, "Não levantar", continuação de bairro entre páginas, nome do arquivo.
4. Conferir os PDFs gerados com o levantamento de teste de Alvarães e com um bairro de nome longo.
5. Calculadora: marcar `gerarRelatorioSorteioAmostra` como obsoleto na próxima versão.
6. Atualizar F-SOR-003 em [plano e sorteio](plano-e-sorteio.md).
