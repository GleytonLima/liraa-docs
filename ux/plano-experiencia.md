# Plano de experiência: reimaginando a coleta e o preenchimento do LIRAa

- **Status:** Proposta
- **Data:** 2026-11-28
- **Base:** [crítica do app atual](critica-app-atual.md), [regras de negócio](../specs/dominio/regras-negocio.md),
  materiais do CEVS-RS sobre o fluxo real do LIRAa/LIA.

## 1. Objetivo

Fazer o LIRAa ser preenchido **rápido, sem erro e sem dúvida sobre o próximo passo**, do cadastro ao
arquivo `.lira` entregue à regional.

### Como vamos medir

| Métrica | Como medir | Meta |
|---|---|---|
| Tempo para cadastrar um levantamento com 3 estratos e 10 bairros | Teste de usabilidade cronometrado | Menos de 10 min |
| Tempo para transcrever o consolidado de 1 estrato | Teste de usabilidade | Menos de 2 min |
| Erros que chegam ao envio (crítica "Verifique!", índice inválido) | Contagem no backend e nos testes | Zero |
| Tarefas concluídas sem ajuda | Teste com 5 coordenadores | 5 de 5 |
| Satisfação | Questionário SUS ao fim do teste | ≥ 75 |

## 2. Quem usa e onde

O fluxo real do LIRAa (CEVS-RS) tem três papéis e um formulário em papel no meio:

| Papel | O que faz | Onde e com o quê |
|---|---|---|
| **Coordenador municipal** | Cadastra o levantamento, monta estratos e bairros, faz o sorteio, distribui os quarteirões, transcreve o consolidado, revisa e envia | Na secretaria, em **notebook ou desktop**; às vezes em tablet |
| **Agente de endemias (ACE)** | Visita os quarteirões sorteados e preenche o **Boletim de Campo e Laboratório** em papel | Em campo, sob sol, **celular** com sinal instável |
| **Laboratório** | Identifica as larvas dos tubitos | Bancada |
| **Gestor estadual/regional** | Recebe os arquivos `.lira`/`.lia` e consolida | Desktop |

Consequência de projeto: **o app atual foi pensado para o celular, mas quem mais o usa é o
coordenador no computador.** Por isso o alvo principal passa a ser o navegador do PC, com o app
instalado como PWA ([ADR-0011](../adr/0011-pc-como-alvo-principal-pwa.md)). Cada tela é desenhada
primeiro para tela larga com teclado e depois adaptada para o celular, sem virar uma versão
espremida.

Perguntas em aberto (validar com usuários na Fase 0):

- Quem digita o consolidado: o coordenador, a partir do "Resumo do Boletim de Campo", ou cada agente?
- Há interesse em o agente registrar o quarteirão no celular, em vez do papel?
- Qual a proporção de municípios que fazem LIA?

## 3. Princípios

1. **Uma jornada, não um formulário.** O levantamento é uma sequência de etapas com começo, meio e
   fim, e o app sempre mostra onde o usuário está e qual é o próximo passo.
2. **Uma coisa por tela.** Cada etapa ocupa a tela inteira; nada de modal para editar dados
   principais.
3. **O número certo na hora certa.** Cálculos (amostra, intervalo, IIP, IB, risco) aparecem
   **enquanto** se digita, não depois.
4. **Errar é difícil, corrigir é fácil.** Validação no campo, com a regra explicada; nada destrutivo
   sem confirmação; nada bloqueante sem motivo.
5. **Fiel ao programa oficial.** Mesmos termos, mesma ordem do boletim, mesmo arquivo de saída
   ([ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md)).
6. **Funciona sem internet, e diz isso.** O usuário sempre sabe se o trabalho está salvo, onde e se
   já foi enviado.
7. **PC primeiro, teclado primeiro.** A tela larga e a digitação contínua (Tab e Enter na ordem do
   boletim) são o caso principal; toque no celular é o caso secundário.
8. **Pensado para o volume real.** Toda lista é desenhada para o maior município, não para o
   exemplo de teste (seção 3.1).

### 3.1 Volume real de dados

O teste com 44 estratos (U16) mostrou que as telas foram desenhadas para 1 a 5 registros. As
ordens de grandeza que cada tela precisa suportar sem perder a orientação:

| Registro | Caso comum | Pior caso | Onde aparece |
|---|---|---|---|
| Estratos por levantamento | 1 a 10 | 300 a 500 (capitais; 8.100 a 12.000 imóveis por estrato, RN-AMO-008) | Plano amostral, bairros e sorteio, consolidado, revisão |
| Bairros por estrato | 1 a 10 | dezenas | Bairros e sorteio |
| Quarteirões sorteados por estrato | dezenas | centenas | Chips, PDF, compartilhar |
| Levantamentos no aparelho | 4 a 6 por ano | dezenas ao longo dos anos | Início |
| Municípios na administração | dezenas | 5.570 | Admin, mapa de risco |

Diretrizes para as telas:

- **Lista e detalhe lado a lado com rolagens independentes** no PC: a lista de estratos rola dentro
  da própria coluna e o detalhe fica sempre visível ao lado (fixo ao rolar).
- **Ações e totais sempre à vista**: "Adicionar estrato" no topo da lista; totais do município e a
  barra do Wizard não podem depender de rolar a lista inteira.
- **Busca e filtro** quando passar de cerca de 10 itens: por número ou nome do estrato e por
  situação ("falta informar", "com alerta", "sorteio desatualizado", "não registrado").
- **Nada de abas para estratos**: com mais de 5, trocar abas por um seletor com busca ou pela
  mesma lista lateral do plano amostral.
- **Navegação de teclado entre estratos** (anterior/próximo) no consolidado, que é a tela de
  digitação contínua.
- **Ações em lote** onde o trabalho se repete: importar estratos e bairros de planilha (CSV),
  sortear todos os estratos de uma vez.
- **Desempenho**: listas grandes renderizadas sob demanda (rolagem virtual) e testes com um
  levantamento sintético de 500 estratos.

## 4. Nova arquitetura de informação

```
Início (lista de levantamentos)
└── Levantamento  ← stepper com status de cada etapa
    1. Cadastro           município, período, total de imóveis → define LIRAa ou LIA
    2. Plano amostral     estratos (n, Q, B, Qa, IA)                     [só LIRAa]
    3. Bairros e sorteio  bairros por estrato, sorteio, PDF/compartilhar [só LIRAa]
    4. Consolidado        transcrição do boletim por estrato (ou município, no LIA)
    5. Revisão            índices, risco, estatística, críticas pendentes
    6. Entrega            gerar .lira/.lia, enviar ao servidor, histórico de envios
Administração (admin-group): envios recebidos, filtros, dashboards
Ajuda: o que é LIRAa/LIA, glossário, contato
```

No **LIA**, as etapas 2 e 3 somem e a etapa 1 já mostra o percentual e os imóveis programados
(RN-TIPO-002).

### Status de cada etapa

`Não iniciada` → `Em andamento` → `Concluída` · ou `Com pendências` (crítica "Verifique!",
conferência do estrato). Uma etapa concluída que depende de outra alterada volta para
`Revisar` (ex.: mudar os quarteirões de um bairro depois do sorteio).

## 5. Telas reimaginadas

### 5.1 Início

- Cartão por levantamento com **município/UF em destaque**, ciclo e período, tipo (LIRAa/LIA) e uma
  barra de progresso das 6 etapas.
- Botão principal de **continuar de onde parou** ("Continuar: consolidado do estrato 3 de 4").
- Selo de situação: `Rascunho` · `Pronto para enviar` · `Enviado em 12/11` · `Arquivo gerado`.
- Indicador discreto e permanente: "Salvo neste aparelho" / "Sem conexão".
- Estado vazio explicando o que o app faz, com botão "Novo levantamento" e um link "Ver exemplo".

### 5.2 Cadastro (etapa 1)

- **Município com busca** por nome ou código IBGE (autocomplete sobre os 5.569 municípios); UF e
  IBGE preenchidos juntos.
- **Período** com seletor de intervalo de datas; **ano e ciclo** sugeridos a partir da data.
- **Total de imóveis** com ajuda ("excluir pontos estratégicos") e, ao sair do campo, o resultado
  imediato:
  > ✅ **LIRAa** — o município terá estratos e sorteio de quarteirões.
  > ou ✅ **LIA, 33% dos imóveis** — 330 imóveis programados, sem estratos (faz um, pula dois).

### 5.3 Plano amostral (etapa 2)

- Lista de estratos em **tela cheia**; em tela larga, lista à esquerda e detalhe à direita.
- Para cada estrato, só dois campos digitados: **imóveis** e **quarteirões** (RN-AMO-003). O resto
  (n, B, Qa, % de quarteirões, IA, fração por quarteirão) aparece calculado ao lado, ao vivo.
- Alerta não bloqueante de composição (RN-AMO-008): "Estratos devem ter entre 8.100 e 12.000
  imóveis".
- Total municipal no rodapé: estratos, imóveis programados, quarteirões a trabalhar.

### 5.4 Bairros e sorteio (etapa 3)

- Bairros do estrato em **lista editável em linha** (nome + quarteirões), com:
  - **colar uma lista** (ex.: da planilha do município: "Centro;200");
  - **reordenar** arrastando, porque a ordem muda o sorteio contínuo (RN-SOR-003);
  - conferência ao vivo: "Soma dos bairros: 190 de 200 quarteirões" (RN-SOR-005).
- Botão explícito **"Sortear quarteirões"**. Depois do sorteio, o resultado fica **travado**;
  "Refazer sorteio" pede confirmação e registra a data do sorteio.
- Resultado por bairro em **chips numerados grandes** (4 · 14 · 24 …), "Não levantar" quando não
  houver (RN-SOR-004).
- Ações: **compartilhar por WhatsApp** (texto por agente/bairro), **baixar PDF**, imprimir.

### 5.5 Consolidado (etapa 4) — a tela mais usada

Layout espelhando o **Resumo do Boletim de Campo**, um estrato por vez:

```
┌ Estrato 2 de 4 · 429 imóveis programados ─────── ◀ ▶ ┐
│ Imóveis inspecionados       [   400 ]   perda 6,8%   │
│                                                      │
│ Ae. aegypti        TB [  2 ]  Outros [ 10 ]  = 12    │
│ Ae. albopictus     TB [  0 ]  Outros [  1 ]  =  1    │
│                                                      │
│ Depósitos com Ae. aegypti                            │
│  A1 [ 5] A2 [  ] B [ 9] C [  ] D1 [  ] D2 [  ] E [  ]│
│                                         Total = 14   │
│ Depósitos com Ae. albopictus           Total [  1 ]  │
│                                                      │
│ ⚠ Depósitos (15) ≥ imóveis positivos (13) ✓          │
├──────────────────────────────────────────────────────┤
│ IIP 3,0  ·  IB 3,5  ·  Risco MÉDIO        [Próximo ▶]│
└──────────────────────────────────────────────────────┘
```

- Campos **vazios** (não 0), **teclado numérico**, Enter avança para o próximo campo na ordem do
  boletim.
- Totais calculados, nunca digitados (RN-CON-001).
- **Crítica inline** (RN-CON-002/003): a mensagem diz o que conferir, não só "Verifique!".
- **Barra fixa** com IIP, IB e risco do estrato atualizados ao digitar (RN-IND-001/002/006); com
  inspecionados vazio, mostra "—" (RN-GER-003).
- Navegação entre estratos sem voltar à lista; salvamento automático a cada campo.

### 5.6 Revisão (etapa 5)

- Painel do município: **IIP e IB municipais** em destaque (RN-IND-007), risco do município,
  distribuição dos estratos por risco e **criadouro predominante** (barra A1…E, RN-IND-003).
- Tabela de estratos com risco por cor **e por texto** (não só cor), ordenável.
- Lista de **pendências** com atalho para corrigir ("Estrato 3: depósitos menores que imóveis
  positivos").
- Estatística (média, desvio, CV — RN-IND-008) recolhida em "Detalhes".

### 5.7 Entrega (etapa 6)

- **Gerar arquivo `.lira`/`.lia`** idêntico ao oficial (RN-ARQ-001 a 004), com prévia das 32 linhas
  e botão de compartilhar/baixar. É a entrega obrigatória e não depende de login nem de conexão.
- **Enviar ao servidor** (opcional, para dashboards), pedindo login só aqui.
- Histórico: "Arquivo gerado em 14/11 · Enviado em 14/11 por fulano".

### 5.8 Administração

- Mantém a lista de envios, mas abre no **ano mais recente com dados**, e não no ano atual vazio.
- Filtros por UF/município/ciclo; detalhe do envio em tela cheia.
- **Mapa de risco por município** da UF escolhida, colorido pelo IIP do último envio de cada
  município no ciclo, com tabela equivalente ao lado e municípios sem envio em cinza
  ([ADR-0013](../adr/0013-mapa-de-risco-por-municipio.md)). Não há mapa de quarteirões.

## 6. Sistema visual

- **Base: Padrão Digital de Governo**, sem a marca gov.br e com aviso de "não é um sistema
  oficial do Ministério da Saúde" ([ADR-0012](../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md)).
  Tipografia Rawline, azul primário `#1351B4`, botões arredondados (pílula), campos com raio de
  6 px, cores de feedback do padrão. As cores dos protótipos são aproximadas e devem ser conferidas
  com os tokens oficiais antes da implementação.
- **Tema claro como padrão** (legível ao sol); escuro opcional, seguindo o sistema.
- **Tipografia:** corpo 16 px, rótulos 14 px no mínimo, números de índice 24–32 px.
- **Áreas de toque** ≥ 48 × 48 px; espaçamento em múltiplos de 8 px.
- **Rótulo sempre visível** acima do campo; placeholder só como exemplo.
- **Cores de risco** com texto e ícone: Baixo (verde), Médio (amarelo), Alto (vermelho), sempre
  com o rótulo escrito.
- **Layout responsivo:** desenhado para 1366 × 768 primeiro; 2 colunas (lista + detalhe) a partir
  de 900 px; 1 coluna no celular. Conteúdo com largura máxima legível (cerca de 1200 px) em
  monitores grandes.
- **Teclado:** Tab segue a ordem do boletim, Enter avança, atalhos para próximo/anterior estrato e
  para salvar; foco sempre visível.
- **PWA:** convite discreto para instalar o app no PC ("Instalar LIRAa no computador") na tela
  inicial.
- **Idioma:** tudo em pt-BR, inclusive componentes do Ionic; nomes científicos em itálico.

## 7. Acessibilidade

- WCAG 2.1 AA: contraste ≥ 4,5:1, foco visível, ordem de tabulação na ordem do boletim.
- Todos os campos e botões de ícone com nome acessível.
- Mensagens de erro associadas ao campo (`aria-describedby`) e anunciadas.
- Testar com TalkBack (Android) e NVDA (Windows).

## 8. Dados, offline e segurança do trabalho

- **Salvamento automático** local a cada alteração, com indicação visível.
- **Exportar/importar backup** do levantamento (arquivo JSON), para trocar de aparelho ou não perder
  dados ao limpar o navegador.
- Aviso ao detectar armazenamento não persistente (navegador pode apagar) e pedido de
  armazenamento persistente.
- Envio ao servidor com fila e nova tentativa automática quando a conexão voltar.

## 9. Roteiro em fases

| Fase | Entrega | Inclui |
|---|---|---|
| **0 — Correções e validação** | Corrigir o que gera dado errado e ouvir usuários | U1, U2, U3, U10, idioma pt-BR, grafia, manifest PWA duplicado 8× no `index.html` e no `angular.json`; entrevistas com 3–5 coordenadores (seção 2) |
| **1 — Jornada** | Estrutura de etapas | Início com status e "continuar", stepper, cadastro com busca de município e definição LIRAa/LIA |
| **2 — Plano e sorteio** | Etapas 2 e 3 | Estratos com cálculo ao vivo, bairros em linha, sorteio travado, chips, compartilhar; depende das correções da calculadora ([situação](../specs/dominio/situacao-calculadora.md)) |
| **3 — Consolidado e entrega** | Etapas 4, 5 e 6 | Consolidado espelhando o boletim, crítica inline, revisão, **arquivo `.lira`/`.lia`**; telas da jornada adaptadas ao volume real (U16, seção 3.1), começando pelo plano amostral e pelos bairros e sorteio |
| **3b — Mapa de risco** | Visão dos gestores | Mapa coroplético por município, por UF e ciclo, com malha do IBGE simplificada em cache ([ADR-0013](../adr/0013-mapa-de-risco-por-municipio.md)) |
| **4 — Campo digital** (opcional) | Agente registra no celular | Boletim de campo por quarteirão, consolidação automática; só se a Fase 0 confirmar a demanda |

Cada fase termina com um teste de usabilidade curto (5 usuários, tarefas da seção 1) antes da
próxima, feito principalmente no PC com teclado e mouse, e com pelo menos uma rodada no celular.

## 10. Próximos passos

1. Aprovar este plano (ele vira uma ADR se mudar a arquitetura do app).
2. Fazer **protótipos navegáveis** das telas 5.1, 5.4 e 5.5 para testar com coordenadores.
   Primeira versão (2026-11-28): https://claude.ai/artifact/TJqmTxBbecYynjXwFpH7VY (privado),
   com Início, Cadastro, Bairros e sorteio, Consolidado no PC e Consolidado no celular, em duas
   páginas: "Padrão Digital de Governo" (atual) e "Identidade própria (v1)", para comparação.
3. Escrever as specs de funcionalidade em `specs/funcionalidades/` a partir das telas aprovadas.
