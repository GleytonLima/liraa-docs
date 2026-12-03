# Decisões de experiência

- **Atualizado em:** 2026-12-02
- **Substitui:** a crítica do app de 2024 e o plano de experiência de 2026-11-28, que guiaram a
  reconstrução das telas e continuam no histórico do repositório.
- **Base:** [regras de negócio](../specs/dominio/regras-negocio.md), materiais do CEVS-RS sobre o
  fluxo real do LIRAa/LIA e um teste com um levantamento de 44 estratos (2026-11-28).

Este documento registra **como o LIRAa App foi pensado para ser usado, e por quê**. O comportamento
de cada tela está nas [specs](../specs/README.md); as escolhas de arquitetura, nas
[ADRs](../adr/README.md).

## Objetivo

O LIRAa deve ser preenchido **rápido, sem erro e sem dúvida sobre o próximo passo**, do cadastro do
município ao arquivo `.lira`/`.lia` entregue à regional.

## Quem usa e onde

O fluxo real do LIRAa tem quatro papéis, com um formulário em papel no meio:

| Papel | O que faz | Onde e com o quê |
|---|---|---|
| **Coordenador municipal** | Cadastra o levantamento, monta estratos e bairros, sorteia, distribui os quarteirões, transcreve o consolidado, revisa e entrega | Na secretaria, em **notebook ou desktop**; às vezes em tablet |
| **Agente de endemias (ACE)** | Visita os quarteirões sorteados e preenche o **Boletim de Campo e Laboratório** em papel | Em campo, sob sol, **celular** com sinal instável |
| **Laboratório** | Identifica as larvas dos tubitos | Bancada |
| **Gestor regional ou estadual** | Recebe os arquivos `.lira`/`.lia` e acompanha os municípios | Desktop |

**Decisão:** quem mais usa o app é o coordenador no computador. Por isso o alvo principal é o
**navegador do PC**, com o app instalável como PWA, e o celular é o caso secundário
([ADR-0011](../adr/0011-pc-como-alvo-principal-pwa.md)). Cada tela é desenhada primeiro para tela
larga com teclado e depois adaptada ao celular, sem virar uma versão espremida. No Android o app é
o mesmo site, instalado como TWA ([ADR-0017](../adr/0017-android-como-twa.md)).

No app, os papéis de uma **organização** (dono, gestor e agente) dizem quem envia e quem vê os
envios ([organizações](../specs/funcionalidades/organizacoes.md)). Eles não precisam coincidir com
os papéis do fluxo de campo: um coordenador costuma ser dono ou gestor.

## Princípios

1. **Uma jornada, não um formulário.** O levantamento é uma sequência de etapas com começo, meio e
   fim. O app sempre mostra onde a pessoa está e qual é o próximo passo
   ([jornada](../specs/funcionalidades/jornada.md)).
2. **Uma coisa por tela.** Cada etapa ocupa a tela inteira; os dados principais não são editados em
   modal.
3. **O número certo na hora certa.** Amostra, intervalo, IIP, IB e risco aparecem **enquanto** se
   digita, não depois.
4. **Errar é difícil, corrigir é fácil.** Validação no campo com a regra explicada; nada
   destrutivo sem confirmação; nada bloqueante sem motivo.
5. **Fiel ao programa oficial.** Mesmos termos, mesma ordem do boletim, mesmo arquivo de saída
   ([ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md)). Os desvios são
   intencionais e registrados ([ADR-0010](../adr/0010-desvios-intencionais-do-sistema-oficial.md)).
6. **Funciona sem internet, e diz isso.** Tudo é salvo no aparelho a cada alteração ("Salvo neste
   aparelho"). A conta só é pedida para enviar e para as organizações.
7. **PC primeiro, teclado primeiro.** Tab e Enter seguem a ordem do boletim; o toque no celular é o
   caso secundário.
8. **Pensado para o volume real.** Toda lista é desenhada para o maior município, não para o
   exemplo de teste (seção a seguir).
9. **Na língua de quem usa.** Português, espanhol e inglês, com troca na hora
   ([ADR-0015](../adr/0015-idiomas-com-troca-em-tempo-de-execucao.md)), e o país escolhido por um
   perfil que deixa explícito o método usado ([ADR-0016](../adr/0016-perfil-de-pais.md)).

## Volume real de dados

O teste com 44 estratos mostrou que as primeiras telas tinham sido pensadas para 1 a 5 registros.
As ordens de grandeza que cada tela precisa suportar sem perder a orientação:

| Registro | Caso comum | Pior caso | Onde aparece |
|---|---|---|---|
| Estratos por levantamento | 1 a 10 | 300 a 500 (capitais; 8.100 a 12.000 imóveis por estrato, RN-AMO-008) | Plano amostral, bairros e sorteio, consolidado, revisão |
| Bairros por estrato | 1 a 10 | dezenas | Bairros e sorteio |
| Quarteirões sorteados por estrato | dezenas | centenas | Chips, PDF, compartilhar |
| Levantamentos no aparelho | 4 a 6 por ano | dezenas ao longo dos anos | Início |
| Envios no painel da organização | dezenas | milhares | Painel de envios, CSV |

Diretrizes, detalhadas na [spec de volume](../specs/funcionalidades/volume.md):

- **Lista e detalhe lado a lado, com rolagens independentes** no PC: a lista de estratos rola na
  própria coluna e o detalhe fica visível ao lado.
- **Ações e totais sempre à vista**: totais do município e a barra de navegação não dependem de
  rolar a lista inteira.
- **Busca e filtro** quando passar de cerca de 10 itens, por número ou nome e por situação ("falta
  informar", "com alerta", "sorteio desatualizado").
- **Nada de abas para estratos**: a partir de 5, um seletor com busca ou a lista lateral.
- **Navegação de teclado entre estratos** no consolidado, que é a tela de digitação contínua.
- **Ações em lote** onde o trabalho se repete, como colar a lista de bairros de uma planilha.

## Arquitetura de informação

```
Levantamentos (início: lista do aparelho)
└── Levantamento  ← stepper com a situação de cada etapa
    1. Cadastro           município, período, total de imóveis → define LIRAa ou LIA
    2. Plano amostral     estratos e cálculo da amostra             [só LIRAa]
    3. Bairros e sorteio  bairros por estrato, sorteio, impressos   [só LIRAa]
    4. Consolidado        transcrição do boletim, por estrato (ou do município, no LIA)
    5. Revisão            índices, risco, críticas pendentes
    6. Entrega            arquivo .lira/.lia e envio à organização ativa
Organizações              criar, convidar, papéis, organização ativa
Painel de envios          envios da organização (dono e gestor), filtros, CSV
Ajuda                     artigos em pt, es e en
```

No **LIA**, as etapas 2 e 3 não existem e o cadastro já mostra o percentual e os imóveis
programados (RN-TIPO-002, [fluxo do LIA](../specs/funcionalidades/fluxo-lia.md)).

Cada etapa tem uma situação (`Não iniciada`, `Em andamento`, `Concluída`, `Com pendências`). Uma
etapa concluída que depende de outra alterada volta a pedir revisão, por exemplo ao mudar os
quarteirões de um bairro depois do sorteio.

## Decisões por tela

| Tela | Decisão | Por quê |
|---|---|---|
| Levantamentos | Cartão por levantamento com município em destaque, tipo, período e progresso; botão de continuar de onde parou | Quem volta ao app quer retomar, não procurar |
| Cadastro | Município com busca por nome; ao informar os imóveis, o app diz na hora se é LIRAa ou LIA | O tipo do levantamento muda todas as etapas seguintes |
| Plano amostral | Só imóveis e quarteirões são digitados por estrato; o resto aparece calculado ao lado | Menos campos, menos erro (RN-AMO-003) |
| Bairros e sorteio | Bairros em lista editável, com colar de planilha; sorteio explícito e **travado** depois de feito; quarteirões em chips; impressos e compartilhar | A ordem dos bairros muda o sorteio contínuo (RN-SOR-003); refazer sem querer mudaria o campo |
| Consolidado | Layout que espelha o Resumo do Boletim de Campo; campos vazios (não zero), teclado numérico, Enter avança; totais calculados; crítica no campo; IIP, IB e risco ao vivo | É a tela mais usada: transcrição contínua do papel |
| Revisão | Índices do município em destaque, estratos por risco com cor **e** texto, pendências com atalho para corrigir | Revisar antes de entregar, sem caçar o erro |
| Entrega | O arquivo `.lira`/`.lia` não depende de login nem de conexão; o envio diz para qual organização vai | O arquivo é a entrega obrigatória; o envio é para acompanhar a equipe |
| Painel de envios | Abre no país da organização; filtros por região, município e ano; CSV com todos os envios dos filtros | Gestores acompanham e levam os dados para planilha |

## Sistema visual

- **Padrão Digital de Governo, sem a marca gov.br**, com o aviso "Não é um sistema oficial do
  Ministério da Saúde" ([ADR-0012](../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md)). Azul
  primário `#1351B4`, tipografia Raleway (alternativa livre à Rawline do padrão), botões em pílula.
- **Tema claro** como padrão, legível ao sol.
- **Tipografia:** corpo de 16 px, rótulos de 14 px no mínimo, números de índice grandes.
- **Áreas de toque** de 48 × 48 px no mínimo; espaçamento em múltiplos de 8 px.
- **Rótulo sempre visível** acima do campo; o placeholder é só exemplo.
- **Risco com cor, texto e ícone:** Baixo (verde), Médio (amarelo), Alto (vermelho).
- **Responsivo:** desenhado para 1366 × 768 primeiro, conferido também em 375 px de largura.
- **Alertas:** a ação que nega ou cancela vem primeiro; nada de "Sim/Não"; os botões dizem o que
  fazem. Enquanto uma ação roda, um indicador pequeno ocupa o lugar do botão.

As lições práticas do padrão aplicadas no código ficam na skill
`liraa-app/.claude/skills/padrao-digital-govbr`.

## Acessibilidade

- WCAG 2.1 AA: contraste de 4,5:1, foco visível, ordem de tabulação igual à do boletim.
- Campos e botões de ícone com nome acessível; mensagens de erro associadas ao campo.
- Risco nunca indicado só por cor.

## O que ainda não foi validado com usuários

As decisões acima vêm dos materiais oficiais e de testes feitos pelo mantenedor, não de testes com
coordenadores. Ficam em aberto:

- Quem digita o consolidado: o coordenador, a partir do resumo do boletim, ou cada agente?
- Há interesse em o agente registrar o quarteirão no celular, em vez do papel?
- Qual a proporção de municípios que fazem LIA?
- Em outros países, o método e os papéis são os mesmos ([perfil de país](../specs/funcionalidades/perfil-pais.md))?

Para medir, quando houver testes: tempo para cadastrar um levantamento de 3 estratos e 10 bairros
(meta: menos de 10 min), tempo para transcrever o consolidado de um estrato (menos de 2 min),
tarefas concluídas sem ajuda (5 de 5) e questionário SUS (75 ou mais).
