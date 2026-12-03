# Funcionalidade: telas preparadas para o volume real de dados (Fase 3)

- **Status:** Implementada nas etapas 2 e 3 (`liraa-app`, 2026-11-28). Aprovada depois da revisão EGM.
- **Base:** teste com 44 estratos (2026-11-28); [decisões de experiência, volume real](../../ux/decisoes-de-experiencia.md#volume-real-de-dados);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md) (PC primeiro);
  [ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md) (Padrão Digital de Governo).
- **Altera:** [plano e sorteio](plano-e-sorteio.md) F-PLA-001 e F-SOR-001 (troca as abas e a lista
  única por lista e detalhe). Mantém a barra de navegação do [jornada](jornada.md) F-JOR-008.
- **Regras de domínio:** RN-AMO-008 (composição dos estratos) e RN-SOR-005 (conferência), em
  [regras de negócio](../dominio/regras-negocio.md).
- **Escopo:** etapas 2 (plano amostral) e 3 (bairros e sorteio) da jornada do levantamento.

## Contexto

O LIRAa é um levantamento amostral do *Aedes aegypti* feito pelo município. O coordenador municipal
divide o município em **estratos** (grupos de 8.100 a 12.000 imóveis, RN-AMO-008), lista os
**bairros** de cada estrato com seus **quarteirões** e o app **sorteia** os quarteirões que os
agentes vão visitar. No app, isso é feito numa jornada de seis etapas, mostrada num assistente
passo a passo (o *Wizard* do Padrão Digital de Governo): um **painel de etapas** no topo, o
conteúdo e a **barra de navegação** no fim ([jornada](jornada.md)). Esta spec trata das etapas 2 e
3, onde se trabalha estrato por estrato. Quem usa é o coordenador, no navegador do PC, digitando a
partir de planilhas e boletins.

## Problema

As etapas 2 e 3 foram desenhadas e testadas com 1 a 5 estratos. Em 2026-11-28, num teste com 44
estratos no PC (janela de 1366 × 850 px, menu lateral aberto):

- **Plano amostral:** a página tem cerca de 3.200 px de altura; só a lista de estratos ocupa
  2.700 px. O detalhe do estrato fica no topo enquanto o item escolhido está no fim da lista.
  "Adicionar estrato", os totais do município e a barra de navegação só aparecem depois de rolar a
  lista inteira.
- **Bairros e sorteio:** as 44 abas de estrato precisam de 5.268 px numa faixa de 868 px.

Pela RN-AMO-008, estimamos que um município grande tenha **centenas** de estratos (estimativa; ver
pendência em F-VOL-001).

## Objetivo

Nas etapas 2 e 3, com até 500 estratos, o coordenador acha qualquer estrato em poucos segundos,
sempre vê as ações e os totais, e passa de um estrato ao próximo sem tirar as mãos do teclado.

## Alternativas consideradas

- **Manter as abas e acrescentar busca:** as abas continuam exigindo rolagem horizontal e não
  mostram a situação de cada estrato. Descartada.
- **Seletor com busca também no PC:** esconde a visão geral (quais estratos faltam). Fica só para
  telas estreitas (F-VOL-003). O [volume real nas decisões de experiência](../../ux/decisoes-de-experiencia.md#volume-real-de-dados)
  já apontava a lista lateral como preferida.
- **Lista paginada (blocos de 50):** cria uma navegação a mais sem ganho sobre lista com rolagem
  própria e busca. Descartada.
- **Tabela editável na etapa 2** (imóveis e quarteirões de todos os estratos numa grade): é a mais
  rápida para digitar centenas de estratos, mas troca uma tela já implementada (F-PLA-001) e perde
  o resumo calculado e os alertas por estrato. Fica como ideia para a spec de importação em lote
  (ver "Fora do escopo").

**Escolha:** lista e detalhe lado a lado, com busca e filtros. Primeiro resolvemos achar e navegar;
digitar e sortear em lote vem numa spec seguinte, que reaproveita esta lista.

## F-VOL-001 — Volumes de referência

| Registro | Caso comum | Volume de projeto |
|---|---|---|
| Estratos por levantamento | 1 a 10 | **500** |
| Bairros num estrato | 1 a 10 | **60** |
| Quarteirões sorteados num estrato | 10 a 100 | **300** |

- Os critérios de aceite usam **500 estratos de 5 bairros** para as listas e **um estrato pesado
  (60 bairros, 300 quarteirões sorteados)** para o detalhe.
- O app não impõe limite: acima desses volumes ele continua funcionando, sem garantia de tempo.

**Pendente de confirmação:** o maior número real de estratos e de bairros por estrato. Fonte
provável: arquivos `.lira` (exportação do programa oficial) de capitais ou os coordenadores
entrevistados ([o que ainda não foi validado](../../ux/decisoes-de-experiencia.md#o-que-ainda-não-foi-validado-com-usuários)).
Se os números reais passarem desses volumes, esta spec é revista.

## F-VOL-002 — Situação de cada estrato

Cada estrato tem **uma única situação** em cada etapa. Ela aparece no item da lista, define os
filtros (F-VOL-004) e as contagens. Quando mais de uma condição vale, ganha a primeira da tabela.

**Etapa 2 (plano amostral):**

| Ordem | Situação | Condição |
|---|---|---|
| 1 | Falta informar | imóveis ou quarteirões do estrato não informados (zero ou vazio) |
| 2 | Com alerta | imóveis fora da composição recomendada (RN-AMO-008) |
| 3 | Pronto | nenhuma das anteriores |

**Etapa 3 (bairros e sorteio):**

| Ordem | Situação | Condição |
|---|---|---|
| 1 | Plano incompleto | "Falta informar" da etapa 2 |
| 2 | Sem bairros | nenhum bairro com quarteirões |
| 3 | Bairros não conferem | soma dos quarteirões dos bairros diferente do total do estrato (RN-SOR-005) |
| 4 | Sorteio desatualizado | sorteado, mas imóveis, quarteirões ou bairros mudaram depois (F-SOR-002) |
| 5 | Não sorteado | ainda sem sorteio |
| 6 | Sorteado | nenhuma das anteriores |

- O item da lista mostra o número do estrato e uma linha com a situação. Na etapa 2, quando
  "Pronto", a linha mostra os números ("9.000 imóveis · 429 programados"); na etapa 3, quando
  "Sorteado", mostra "N quarteirões sorteados".
- O detalhe do estrato continua mostrando **todos** os alertas, não só o que define a situação.
- A etapa 2 não considera a soma dos bairros: ela é conferida na etapa 3.

**Critérios de aceite:**

1. Um estrato sem imóveis aparece como "Falta informar" na etapa 2 e "Plano incompleto" na etapa 3,
   mesmo com 0 imóveis estando fora da composição recomendada.
2. Um estrato sorteado cujos bairros mudaram e cuja soma não confere aparece como "Bairros não
   conferem".
3. Em cada etapa, a soma das contagens de todas as situações é igual ao total de estratos.

## F-VOL-003 — Lista e detalhe

### No PC (janela com 900 px ou mais de largura)

- Faixa de **totais** no topo do conteúdo, acima da lista e do detalhe:
  - etapa 2: estratos, imóveis programados, quarteirões da amostra;
  - etapa 3: estratos sorteados (X de N) e quarteirões sorteados.
- Abaixo dela, duas colunas, **cada uma com rolagem própria**: à esquerda a lista de estratos; à
  direita o estrato escolhido.
- A altura do bloco do Wizard fica limitada à área visível da janela, de modo que o painel de
  etapas, a faixa de totais, o topo da lista, o cabeçalho do detalhe e a barra de navegação ficam
  sempre à vista. O que não cabe rola dentro da sua coluna.
- No topo da coluna da lista: busca e filtros (F-VOL-004) e, **só na etapa 2**, "Adicionar estrato".
- No cabeçalho do detalhe: "Estrato 12 de 44" (número do estrato e total de estratos) e os botões
  **‹ Anterior** e **Próximo ›**, no formato de paginação (setas para a esquerda e a direita; setas
  para cima e para baixo leriam como "mover"). Na etapa 2, **"Remover estrato N"** fica no fim do
  cartão do estrato, longe da navegação.
- A largura de 900 px é a da janela do navegador. Com o menu lateral fixo aberto, a área do
  conteúdo é menor; o layout em duas colunas continua.

### Abaixo de 900 px

- No topo do conteúdo, um **seletor de estrato** mostra o estrato escolhido e sua situação, com os
  botões anterior e próximo ao lado.
- Tocar ou clicar no seletor abre a lista em tela cheia, com busca, filtros e (etapa 2)
  "Adicionar estrato". A lista fecha pelo botão fechar, pela tecla Esc ou pelo voltar do sistema;
  ao escolher um estrato ela fecha sozinha. O foco volta para o seletor.

**Critérios de aceite** (500 estratos de 5 bairros; janela maximizada numa tela de 1366 × 768 px,
área visível de cerca de 1366 × 650 px; menu lateral fixo aberto):

1. Etapa 2, sem rolar a página: painel de etapas, faixa de totais, busca, filtro, "Adicionar
   estrato", pelo menos 2 itens da lista (5 a partir de 768 px de área visível), o cabeçalho do
   detalhe, os dois campos do estrato, o resumo calculado e a barra de navegação.
2. Etapa 3 com o estrato pesado, sem rolar a página: painel de etapas, faixa de totais, busca,
   filtro, pelo menos 2 itens da lista (5 a partir de 768 px), o cabeçalho do detalhe, o início da
   tabela de bairros e a barra de navegação. O resto do detalhe rola dentro da coluna.

Nota da medição (fase 3, 2026-11-28): a 650 px de altura visível, as partes fixas ocupam quase
tudo. Para caber, nas etapas 2 e 3 do PC a descrição abaixo do título sai, o título e os totais
ficam na mesma linha, a barra fica mais baixa e, em janelas com até 800 px de altura, o painel de
etapas fica compacto. O critério original de 5 itens só é atingido com 768 px de área visível.
3. Escolher o estrato 480 na lista não move a lista nem a página.
4. Em 375 × 812 px, o seletor e o cabeçalho do detalhe aparecem sem rolar.

## F-VOL-004 — Busca e filtros

Aparecem quando o levantamento tem **mais de 10 estratos**. Com 10 ou menos, a lista é simples,
também na tela cheia do celular.

- **Busca:**
  - pelo número do estrato: mostra os estratos cujo número contém o que foi digitado, com o número
    exato primeiro e os demais em ordem crescente;
  - na etapa 3, também pelo nome do bairro, sem diferenciar acentos e maiúsculas ("sao" acha "São
    Jorge"). O item mostra o bairro encontrado. Os resultados por número vêm antes dos por bairro.
- **Filtro:** um campo de seleção "Situação" com "Todos" e uma opção por situação da F-VOL-002,
  cada uma com a contagem ("Falta informar (50)"). Só uma situação por vez. Busca e filtro se
  combinam. (Um campo de seleção ocupa uma linha; botões por situação ocupariam até quatro.)
- Sem resultado: "Nenhum estrato encontrado" e o botão "Limpar busca e filtros".
- Busca e filtro valem enquanto a tela estiver aberta; não são salvos.

**Critérios de aceite** (500 estratos):

1. Digitar "123" deixa na lista só o estrato 123.
2. Digitar "12" mostra o 12 primeiro e depois 112, 120 a 129, 212, 312 e 412.
3. Na etapa 3, digitar "sao" mostra os estratos com bairro "São ..." e o nome do bairro no item.
4. Com 11 estratos aparecem busca e filtros; com 10, não.

## F-VOL-005 — Navegação entre estratos

- A seleção é guardada pelo **número do estrato**, não pela posição na lista.
- **Anterior** e **próximo** percorrem a **lista visível** (já com busca e filtro). No primeiro e no
  último item visível, o botão correspondente fica desabilitado; não há volta ao início.
- **Alt + ↑** e **Alt + ↓** fazem o mesmo, **inclusive com o foco num campo** do estrato. Antes de
  trocar, o valor que está sendo digitado é salvo. Depois de trocar, o foco vai para o primeiro
  campo do novo estrato.
- Se a busca ou o filtro esconderem o estrato escolhido, ele continua no detalhe, a lista não rola
  e "próximo" leva ao primeiro item visível com número maior (anterior, ao último com número menor).
- Ao **adicionar** um estrato (etapa 2), busca e filtro são limpos, o novo estrato é escolhido, a
  lista rola até ele e o foco vai para o primeiro campo.
- Ao **remover** o estrato escolhido, passa a ser escolhido o de mesmo número (o seguinte, que foi
  renumerado) ou, se era o último, o novo último.

**Critérios de aceite:**

1. Alt + ↓ no estrato 44, com o foco no campo de imóveis e um valor digitado, salva o valor, leva
   ao 45, rola a lista até ele e põe o foco no campo de imóveis do 45.
2. Com o filtro "Não sorteado" ativo, "próximo" pula os estratos sorteados.
3. Adicionar um estrato com o filtro "Pronto" ativo limpa o filtro e mostra o novo estrato escolhido.

## F-VOL-006 — Desempenho

Medido no Chrome com a aba Performance do DevTools, CPU com redução de 4× (simula um PC modesto),
500 estratos de 5 bairros:

1. Abrir a etapa 2 ou 3: até **1 s** entre o clique na etapa e a lista aparecer e aceitar cliques.
2. Digitar num campo do estrato: cada tecla processada em até **100 ms**.
3. Trocar de estrato: até **200 ms** entre o clique (ou atalho) e o novo detalhe na tela.
4. Durante a digitação, nenhuma tarefa acima de 100 ms causada pelo salvamento.

**Medição (fase 6, 2026-11-28).** Feita no navegador do app, em modo de desenvolvimento (mais lento
que o build de produção), com 500 estratos de 5 bairros e área visível de 1366 × 650 px. O
navegador usado não permite reduzir a CPU; a coluna "com 4×" é a estimativa multiplicando por 4.

| Critério | Medido | Com 4× (estimativa) | Limite |
|---|---|---|---|
| 1. Abrir a etapa 2 / etapa 3 | 82 ms / 73 ms | cerca de 330 ms | 1 s |
| 2. Processar uma tecla | 3 ms de processamento, 48 ms até a tela atualizar | cerca de 190 ms até a tela, no pior caso | 100 ms |
| 3. Trocar de estrato | 8 ms | cerca de 32 ms | 200 ms |
| 4. Salvar (recalcular 500 estratos e regravar) | 10 ms, nenhuma tarefa acima de 50 ms | cerca de 40 ms | 100 ms |

Nenhuma das correções previstas na fase 6 foi necessária; a rolagem virtual não foi adotada. O
critério 2 é o único que, multiplicado por 4, pode passar do limite: o tempo é quase todo de
desenho da tela, não de cálculo. Falta confirmar no Chrome com a CPU reduzida no DevTools.

## Riscos e limites

- **Volumes reais desconhecidos** (F-VOL-001): se forem maiores, revisar a spec.
- **Custo de salvar:** hoje cada salvamento recalcula e grava o levantamento inteiro. Com 500
  estratos pode passar de 100 ms. Mitigação no plano de implementação (fase 6).
- **Atalhos:** Alt + ↑/↓ pode colidir com atalhos do navegador, do sistema ou de leitores de tela.
  Testar com NVDA no Chrome e no Edge; se colidir, trocar o atalho antes de entregar.
- **Rolagem virtual,** se for adotada (fase 6): itens fora da tela saem da página, o que afeta o
  Ctrl+F do navegador e a leitura do tamanho da lista pelos leitores de tela. Se adotada, a lista
  informa posição e tamanho (`aria-setsize`, `aria-posinset`).
- **Renumeração ao remover** (já existe hoje): remover o estrato 3 renumera todos os seguintes,
  inclusive os já sorteados cujas listas foram entregues aos agentes. Com centenas de estratos o
  efeito cresce. Não é resolvido aqui; fica registrado para uma spec própria.

## Fora do escopo desta versão

- Consolidado (etapa 4) e revisão (etapa 5): próxima versão desta spec, com os mesmos padrões.
- **Colar lista de estratos** de planilha, **tabela editável** e **sortear todos os estratos
  pendentes**: spec própria, que usa a lista desta.
- Guardar o estrato escolhido entre etapas ou ao recarregar a página (por exemplo, na URL).
- Limite ou aviso de quantidade de estratos.
- Mudar a renumeração ao remover estratos ou qualquer regra RN-*.
- Lista de levantamentos da tela inicial e área administrativa adaptadas ao volume.

## Plano de implementação

Repositório `liraa-app`. A biblioteca de cálculo (`liraa-calculadora-typescript`) não muda: só se
usa a função que ela já exporta, `alertasComposicaoEstrato`.

### Arquivos

| Arquivo | Ação |
|---|---|
| `src/app/core/texto.ts` | Criar: `normalizarTexto` (sem acentos, minúsculas), extraída de `gerenciar.page.ts` |
| `src/app/levantamento/gerenciar.page.ts` | Alterar: usar `normalizarTexto` |
| `src/app/levantamento/estratos.ts` | Alterar: funções de situação, busca e navegação (fase 1) |
| `src/app/levantamento/jornada.ts` | Alterar: usar `estratoCompleto` e `temBairros` de `estratos.ts` |
| `src/app/levantamento/lista-estratos.component.ts`, `.html`, `.scss` | Criar: componente da lista |
| `src/app/levantamento/levantamento.module.ts` | Alterar: declarar o componente |
| `src/app/levantamento/_jornada-telas.scss` | Alterar: mover `.lista` e `.item-estrato` para o componente |
| `src/app/levantamento/plano.page.ts`, `.html`, `.scss` | Alterar: lista e detalhe, totais no topo, navegação |
| `src/app/levantamento/sorteio.page.ts`, `.html`, `.scss` | Alterar: idem; remover `ion-segment` e `rotuloAba()` |
| `src/global.scss` | Alterar: modificador `.layout-jornada.lista-detalhe` e modal em tela cheia |
| `src/app/core/levantamento.objectmother.ts` | Alterar: `gerarLevantamentoVolume` |
| `src/app/app.component.ts` | Alterar: expor o gerador só em desenvolvimento |
| `src/app/levantamento/estratos.spec.ts`, `jornada.spec.ts`, `sorteio.page.spec.ts` | Alterar: novos casos |
| `src/app/levantamento/lista-estratos.component.spec.ts`, `plano.page.spec.ts` | Criar |
| `package.json` | Só se a fase 6 adotar rolagem virtual: `@angular/cdk@^17` |

### Funções puras em `estratos.ts`

- `estratoCompleto(e)`: imóveis > 0 e quarteirões > 0 (o informado ou, em levantamentos antigos, a
  soma dos bairros). Substitui `completo()` de `plano.page.ts` e a função local de `jornada.ts`.
- `temBairros(e)`: algum bairro com quarteirões > 0. Substitui a de `jornada.ts`.
- `situacaoPlano(e)`: `'falta-informar' | 'com-alerta' | 'pronto'`. "Com alerta" usa
  `alertasComposicaoEstrato(imóveis)` da calculadora, **não** `conferencia().alertas` (que inclui
  a soma dos bairros e marcaria quase todos os estratos na etapa 2).
- `situacaoBairros(e)`: as seis situações da etapa 3, na ordem da F-VOL-002. "Bairros não conferem"
  compara `somaQuarteiroesBairros` com `quarteiroesEstrato` de `conferencia(e)`.
- `filtrarEstratos(itens, busca, filtro, buscarBairros)`: devolve os números visíveis na ordem da
  F-VOL-004, usando `normalizarTexto`.
- `vizinho(visiveis, atual, direcao)`: número do estrato anterior ou próximo pela regra da F-VOL-005.

### Componente `app-lista-estratos`

- Entradas: `itens` (lista de `{ numero, situacao, rotuloSituacao, linha, bairros? }`, calculada pela
  tela), `selecionado` (número), `filtros` (`{ codigo, rotulo }[]` da etapa), `buscarBairros`
  (etapa 3), `podeAdicionar` (etapa 2).
- Saídas: `selecionar(numero)`, `adicionar()`, `visiveisMudou(numeros[])`.
- Guarda a busca e o filtro, mostra as contagens, rola até o escolhido (`scrollIntoView` com
  `block: 'nearest'`) e trata Alt + ↑/↓ (`HostListener` no documento, com `preventDefault`), pedindo
  antes à tela que salve o valor pendente (saída `antesDeTrocar`).
- `*ngFor` com `trackBy` pelo número.
- Os estilos da lista saem de `_jornada-telas.scss` e vão para o `.scss` do componente.

### Telas

- **Cálculo uma vez por mudança:** cada tela monta `itens` e os totais quando o levantamento chega
  do store e, ao digitar, recalcula só o estrato editado. Os templates deixam de chamar `programados`,
  `totais`, `resumo`, `alertas` e `situacao` a cada ciclo de detecção de mudanças.
- **Valor pendente:** a tela marca o estrato como pendente no `ionInput` e salva no `ionChange` ou
  antes de trocar de estrato.
- **Seleção** pelo número; ao receber o levantamento do store, se o número não existe mais, aplica a
  regra de remoção da F-VOL-005 (hoje a etapa 2 ajusta para o último e a etapa 3 volta ao primeiro).
- **Foco:** depois de adicionar ou trocar, espera o levantamento voltar do store e chama `setFocus()`
  no primeiro `ion-input`.

### Layout

- `global.scss`: modificador `.layout-jornada.lista-detalhe` (só nas etapas 2 e 3; as outras telas
  não mudam), a partir de 900 px:
  `height: calc(100dvh - 56px - 48px)` (cabeçalho e margens), coluna flexível; as duas colunas com
  `min-height: 0` e `overflow-y: auto`. Abaixo de 900 px, sem limite de altura.
- Se o critério 1 da F-VOL-003 não couber na medição, nesta ordem: esconder a descrição abaixo do
  título, reduzir as margens, compactar o painel de etapas.
- Tela cheia abaixo de 900 px: `ion-modal` com a classe nova `modal-tela-cheia`. A classe atual
  `modal-liraa` só ocupa a tela toda abaixo de 600 px.

### Dados de teste

- `gerarLevantamentoVolume(estratos, bairros)` em `levantamento.objectmother.ts`, gerando
  `EstratoApp` com todas as situações da F-VOL-002 (alguns sem imóveis, com alerta, sem bairros,
  com bairros que não conferem, sorteados, desatualizados), para que todos os filtros tenham contagem.
- Em desenvolvimento (`environment.production` falso), o `AppComponent` expõe
  `window.liraaDev.gerarVolume(500, 5)`, que grava o levantamento pelo store. Não existe no build
  de produção.

### Fases

Cada fase termina com `npm test` e `npm run build` sem erros. (`npm run lint` está quebrado desde
antes desta spec.)

1. `normalizarTexto` e funções puras de `estratos.ts`, com testes; `jornada.ts` e `gerenciar.page.ts`
   passam a usá-las.
2. Componente `app-lista-estratos` e etapa 2 usando o componente (ainda sem limite de altura).
3. Layout no PC: modificador `.lista-detalhe`, totais no topo, cabeçalho do detalhe, navegação e
   atalhos na etapa 2.
4. Celular: seletor e lista em tela cheia na etapa 2.
5. Etapa 3: trocar `ion-segment` pelo componente, totais da etapa 3, estado vazio (`#semEstratos`)
   dentro do novo layout.
6. Desempenho: gerar 500 × 5 e o estrato pesado, medir a F-VOL-006. Se falhar, nesta ordem:
   recalcular só o estrato alterado ao salvar (hoje `atualizarPlano` roda em todos), tirar o
   `console.log` do levantamento inteiro em `levantamento.service.ts`, e por último rolagem virtual
   (`@angular/cdk/scrolling`, rolando com `scrollToIndex`).
7. Validação no navegador (manual, com medições anotadas na PR) em 1366 × 768 e 375 × 812 px;
   atualizar F-PLA-001 e F-SOR-001 em [plano e sorteio](plano-e-sorteio.md), registrar o
   problema do teste com 44 estratos como resolvido nas etapas 2 e 3 e acrescentar à skill
   `liraa-app/.claude/skills/padrao-digital-govbr/SKILL.md` o padrão lista e detalhe para volumes
   grandes.

### Casos de teste

- `estratos.spec.ts`:
  - situação de cada linha das duas tabelas da F-VOL-002, inclusive os empates;
  - a soma das contagens é igual ao total;
  - busca: "123", "12" (ordem), "sao" com acentos e maiúsculas, número antes de bairro;
  - `vizinho`: extremos, filtro ativo, estrato escolhido escondido.
- `lista-estratos.component.spec.ts`:
  - 10 estratos sem busca, 11 com;
  - contagens dos filtros;
  - lista vazia e "Limpar busca e filtros";
  - Alt + ↓ dentro de um campo pede o salvamento antes de trocar;
  - escolher não muda a rolagem.
- `plano.page.spec.ts`:
  - adicionar limpa filtros, escolhe e foca o novo estrato;
  - remover mantém uma seleção válida;
  - "Com alerta" não depende dos bairros.
- `sorteio.page.spec.ts`: sem abas; totais "X de N sorteados".
