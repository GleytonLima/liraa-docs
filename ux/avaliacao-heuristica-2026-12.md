# Avaliação heurística do LIRAa App (Nielsen)

- **Data:** 2026-12-12
- **Avaliador:** Claude (um avaliador só; Nielsen recomenda de 3 a 5 para achar a maioria dos problemas)
- **Versão:** `liraa-app` local (`npm start`, porta 4200), sem login
- **Telas percorridas:** lista de levantamentos, cadastro (novo e existente), plano amostral
  (60 estratos), bairros e sorteio, consolidado, revisão, entrega, Ajuda. Revisão também em 375 px.
- **Dados:** gerados com `liraaDev.gerarCompleto()`, `gerarVolume(60, 5)` e `gerarLIA()`.
- **Fora do escopo:** organizações, envios ao servidor, painel admin e Lixeira (pedem login).

## Escala de gravidade (Nielsen)

0 = não é problema · 1 = cosmético · 2 = pequeno · 3 = grande (prioridade alta) · 4 = catástrofe

## Resumo

| # | Problema | Heurística | Grav. |
|---|---|---|---|
| P1 | Novo levantamento parece salvo, mas só é gravado ao clicar em "Próximo"; sair antes perde tudo | H1, H3 | **3** |
| P2 | Recarregar a página (F5) ou abrir o link de uma etapa mostra a etapa vazia | H1, H5 | **3** |
| P3 | "Próximo" desabilitado sem dizer o que falta; datas ficam vermelhas sem mensagem | H9, H1 | 2 |
| P4 | Entrega bloqueia o arquivo até "revisar", mas a revisão continua "Não iniciada" mesmo aberta | H1, H6 | 2 |
| P5 | Consolidado do LIRAa é uma página longa com todos os estratos, diferente do plano e do sorteio | H4, H7 | 2 |
| P6 | Revisão não diz o risco do município (IIP 2,3 = Médio) | H2 | 2 |
| P7 | "Cancelar" no cadastro de um levantamento já salvo; nas outras etapas é "Sair" | H3, H4 | 2 |
| P8 | "Continue de onde parou" não aponta o último levantamento aberto | H1 | 1 |
| P9 | Barra de progresso do cartão em amarelo sem legenda | H1, H6 | 1 |
| P10 | Título do cabeçalho muda de natureza: "Cadastro" na etapa 1, município nas outras | H4 | 1 |
| P11 | Códigos A1–E e "Inspeção no quarteirão" sem ajuda no próprio campo | H2, H10 | 1 |
| P12 | Dois cartões "Alvarães – AM" iguais, diferenciados só pela etiqueta LIRAa/LIA | H6 | 1 |
| P13 | Campos de *Aedes albopictus* com o mesmo peso dos de *aegypti*, quase sempre zero | H8 | 1 |

## Por heurística

### H1. Visibilidade do status do sistema

**Funciona bem**
- "Salvo neste aparelho às 14:43" no cabeçalho.
- O stepper mostra ✓ nas etapas concluídas e "!" nas pendências.
- O tipo (LIRAa ou LIA) aparece assim que se digita o total de imóveis.
- O resumo do estrato é recalculado enquanto se digita.

**Problemas**
- **P1 (3).** Em "Novo levantamento" o cabeçalho já diz "Salvo neste aparelho" antes de qualquer
  gravação. O registro só é criado em `save()` (`gerenciar.page.ts`, ao clicar em "Próximo").
  - Teste: escolhi Goiânia e digitei o total de imóveis, sem as datas, e fui para a lista. O rascunho não
    existia.
  - Quem preenche parte do cadastro e é interrompido perde o que digitou, mesmo com o aviso
    de "salvo".
  - *Sugestão:* gravar o rascunho no primeiro campo preenchido (como as outras etapas), ou mostrar
    "Ainda não salvo" até o primeiro salvamento.
- **P2 (3).** Recarregar a página numa etapa, ou abrir o link dela direto, mostra a etapa vazia.
  - O que aparece: plano com "0 estratos" e o botão "Adicionar estrato" ativo; revisão sem
    índices.
  - Causa provável: a lista é a única tela que carrega os levantamentos do aparelho
    (`loadLevantamentosOffline`) e marca o atual (`setLevantamentoId`). As etapas leem
    `selectCurrentLevantamento` e esperam calados se ele não existe.
  - Risco: a pessoa acha que perdeu o trabalho, ou começa a digitar numa tela sem dados.
  - *Sugestão:* cada etapa carrega pelo `id` da rota quando o estado está vazio, com
    `app-carregando` enquanto isso.
- **P4 (2).** Abri a Revisão pelo stepper e fui à Entrega. "Baixar arquivo .lira" continuava
  desabilitado ("Revise os índices antes de entregar"), e o stepper e o celular mostravam
  "Revisão · Não iniciada".
  - A regra escondida parece ser "passar pelo botão Próximo: entrega".
  - *Sugestão:* um botão explícito "Conferi os índices" na revisão, ou contar a revisão como feita
    ao abri-la.
- **P8 (1).** Abri o LIRAa de Alvarães na revisão e voltei à lista. "Continue de onde parou"
  continuava mostrando o LIA.
- **P9 (1).** No cartão "Teste de volume", o 3º segmento da barra fica amarelo e o texto diz
  "Etapa 1 de 6 · Cadastro". Sem legenda, o amarelo não diz nada. *Sugestão:* dica (`title`)
  ou texto "1 pendência no sorteio".

### H2. Correspondência entre o sistema e o mundo real

**Funciona bem:** termos do Manual e do boletim oficial, "faz um, pula quatro", o mesmo arquivo
`.lira`/`.lia` do programa oficial.

**Problemas**
- **P6 (2).** A revisão mostra o IIP do município (2,3) e a distribuição dos estratos por risco,
  mas não a classificação do município ("Médio"). Na reunião com o gestor, essa é a primeira coisa
  que se pergunta.
- **P11 (1).** Os códigos A1, A2, B, C, D1, D2 e E no consolidado não têm explicação no campo. A
  Ajuda tem "Tipos de recipientes (A1 a E)", mas não há atalho para ela a partir daí.

### H3. Controle e liberdade do usuário

**Funciona bem**
- O stepper é não linear.
- "Voltar" e "Sair" não perdem nada.
- Exclusões pedem confirmação, e a Lixeira tem "Desfazer".

**Problemas**
- **P7 (2).** No cadastro de um levantamento que já existe, o botão é **"Cancelar"**; nas outras
  etapas, **"Sair"**. Como o app salva sozinho, "Cancelar" faz pensar que vai desfazer as
  alterações. *Sugestão:* "Sair" em todas as etapas de um levantamento existente; "Cancelar" só no
  novo, se o P1 continuar.
- P1 também se enquadra aqui: sair do novo levantamento descarta o que foi digitado, sem aviso.

### H4. Consistência e padrões

- **P5 (2).**
  - O plano e o sorteio usam lista e detalhe, com busca, filtro por situação e "Estrato 1 de 60".
  - O consolidado do LIRAa empilha todos os estratos numa página só, em blocos que abrem e
    fecham. Com 500 estratos, isso vira uma rolagem enorme, justamente na etapa de mais digitação.
  - O consolidado também não tem o título "Etapa 4 de 6 · Consolidado" que as outras etapas têm.
  - *Sugestão:* mesmo padrão `lista-detalhe` (`app-lista-estratos` + `app-navegacao-estrato`).
- **P10 (1).** O título do cabeçalho é "Cadastro" na etapa 1 e "Alvarães – AM" nas demais.
- P7 (Cancelar × Sair).

### H5. Prevenção de erros

**Funciona bem**
- Um estrato com 50 imóveis mostra na hora "Estratos devem ter ao menos 2.000 imóveis. Considere
  juntar com um estrato vizinho".
- A data final anterior à inicial é validada.
- O município é escolhido numa lista, por nome ou código IBGE.
- A entrega exige a revisão.

**Problemas:** P2 (digitar numa etapa sem dados carregados).

### H6. Reconhecimento em vez de memorização

**Funciona bem:** quarteirões a levantar listados por bairro; resumo do estrato ao lado dos campos;
total "350 de 350 quarteirões · 83 de 83 da amostra".

**Problemas**
- **P12 (1).** Dois cartões "Alvarães – AM", mesmo período, diferem só na etiqueta pequena
  LIRAa/LIA. *Sugestão:* o tipo no título do cartão ("Alvarães – AM · LIA"), como já faz o
  "Continue de onde parou".
- P4: o que libera o arquivo precisa ser lembrado.

### H7. Flexibilidade e eficiência de uso

**Funciona bem:**
- teclado primeiro (Tab na ordem do boletim, Alt + ↑/↓ na lista);
- "Colar lista" de bairros;
- busca de estrato por número e filtro "Falta informar".

**Problemas:** P5 (no consolidado não há "ir ao próximo estrato pendente" nem filtro).

### H8. Estética e design minimalista

**Funciona bem:** visual limpo do gov.br; uma coisa por tela; números grandes na revisão.

**Problemas**
- **P13 (1).** No consolidado, os campos de *albopictus* ocupam tanto espaço quanto os de *aegypti*.
  *Sugestão:* recolhidos por padrão, abertos se houver valor.

### H9. Ajudar a reconhecer, diagnosticar e corrigir erros

**Funciona bem:** os avisos do estrato dizem o problema e o que fazer.

**Problemas**
- **P3 (2).**
  - No cadastro, "Próximo: plano amostral" fica desabilitado sem dizer o que falta. Clicar nele
    não faz nada.
  - Data início e data fim ficam com borda vermelha, sem texto.
  - *Sugestão:* deixar o botão ativo e, ao clicar, levar o foco ao primeiro campo pendente com a
    mensagem ("Informe a data de início").
  - Esse é o padrão do gov.br: a mensagem de erro fica abaixo do campo.

### H10. Ajuda e documentação

**Funciona bem**
- A Ajuda é completa e funciona sem internet: 13 assuntos, incluindo A1–E, índices e risco.
- A página inicial traz um "Saiba mais" por etapa.

**Problemas:** P11 (falta ligar os campos aos assuntos da Ajuda).

## Prioridade sugerida

1. **P2 e P1**: os dois dão a impressão de perda de dados, o pior para quem trabalha sem internet.
2. **P3, P4 e P7**: bloqueios e botões que não dizem por quê.
3. **P5**: o consolidado no padrão lista e detalhe, pensando em 500 estratos.
4. **P6 e P11**: revisão e ajuda mais próximas do que o gestor lê.
5. Cosméticos (P8–P10, P12, P13).

## Limitações

- Um avaliador só, sem usuários reais. Os achados são hipóteses a confirmar em teste de
  usabilidade com técnicos municipais.
- As datas do cadastro não aceitaram digitação pela ferramenta de automação (campo de data
  nativo). Isso não foi contado como problema.
- O P2 foi reproduzido com F5 e com link direto, antes da correção.

## Correções (2026-12-12)

Os 13 problemas foram corrigidos no `liraa-app` no mesmo dia. Cada um tem teste automatizado e foi
conferido no navegador (1366 × 768 e 375 px).

| # | O que mudou |
|---|---|
| P1 | O levantamento novo é gravado assim que o município é escolhido. Depois disso, cada alteração do cadastro é salva sozinha, como nas outras etapas. Antes do município, o cabeçalho diz "Ainda não salvo". |
| P2 | Cada etapa carrega o levantamento do aparelho pelo endereço quando o estado está vazio (guarda de rota `garantirLevantamento`). Um levantamento que não existe no aparelho leva à lista. |
| P3 | "Próximo" fica sempre ativo. Com campos vazios, mostra a mensagem embaixo de cada um ("Informe a data de início") e leva o foco ao primeiro. |
| P4 | Abrir a Revisão com os índices à vista registra a revisão (F-JOR-009 atualizada). A Entrega diz "Abra a revisão e confira os índices antes de entregar." |
| P5 | O consolidado do LIRAa passou a usar lista e detalhe: busca, filtro por situação (Falta informar, Pendente, Confere), "Estrato 1 de 60", anterior e próximo, e seletor no celular. Tem também o título "Etapa 4 de 6" e os totais. Passou a salvar a cada alteração. |
| P6 | A Revisão e o resumo de índices mostram o risco do município pelo IIP também no LIRAa. |
| P7 | No cadastro de um levantamento já salvo, o botão é "Sair". "Cancelar" só aparece num levantamento novo, antes de ele ser salvo. |
| P8 | "Continue de onde parou" aponta o último levantamento aberto. |
| P9 | Abaixo da barra, o cartão diz "1 etapa com pendência" ao lado do amarelo. |
| P10 | No cadastro, o cabeçalho mostra o município, como nas outras etapas. |
| P11 | "O que são A1 a E?" ao lado dos recipientes, e "?" em "Inspeção no quarteirão". Os dois levam ao artigo da Ajuda. |
| P12 | Quando há dois cartões do mesmo município, o tipo vai no título ("Alvarães – AM · LIA"). |
| P13 | No LIRAa, o bloco *Aedes albopictus* fica recolhido enquanto está vazio e abre sozinho quando tem valor. No LIA continua aberto, porque os campos são obrigatórios. |

Ainda falta confirmar as correções com usuários reais, num teste de usabilidade com técnicos
municipais.
