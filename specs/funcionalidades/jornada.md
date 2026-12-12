# Funcionalidade: jornada do levantamento (Fase 1)

- **Status:** Implementada no `liraa-app` (2026-11-28), validada em tela de PC (1366 px) e de
  celular (375 px)
- **Base:** [decisões de experiência](../../ux/decisoes-de-experiencia.md);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md); [ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md).
- **Regras de domínio usadas:** RN-TIPO-001, RN-TIPO-002, RN-CON-001 a RN-CON-003, RN-GER-003.

## Objetivo

O usuário sempre sabe em que etapa está cada levantamento, o que falta e qual é o próximo passo.

## F-JOR-001 — Etapas

O levantamento LIRAa tem 6 etapas, nesta ordem (o LIA tem 4: Cadastro, Consolidado, Revisão e
Entrega, sem plano amostral nem sorteio — [fluxo do LIA](fluxo-lia.md) F-LIA-001):

| # | Etapa | Tela na Fase 1 |
|---|---|---|
| 1 | Cadastro | `levantamentos/gerenciar/:id` (dados gerais) |
| 2 | Plano amostral | `levantamentos/plano/:id` (desde a Fase 2) |
| 3 | Bairros e sorteio | `levantamentos/sorteio/:id` |
| 4 | Consolidado | `levantamentos/registrar/:id` |
| 5 | Revisão | `levantamentos/revisao/:id` (F-JOR-009) |
| 6 | Entrega | `levantamentos/entrega/:id`: arquivo `.lira`/`.lia` e envio ao servidor (F-JOR-009) |

Na Fase 1 algumas etapas dividem a mesma tela; as Fases 2 e 3 separam as telas.

## F-JOR-002 — Situação de cada etapa

Cada etapa está em uma das situações: **Não iniciada**, **Em andamento**, **Com pendências** ou
**Concluída**. Regras, calculadas a partir dos dados salvos no aparelho:

| Etapa | Concluída quando | Em andamento quando | Com pendências quando |
|---|---|---|---|
| 1 Cadastro | município, período (início e fim) e total de imóveis preenchidos | algum desses preenchido | — |
| 2 Plano amostral | há ao menos 1 estrato e todos têm imóveis > 0 e quarteirões > 0 (digitados; dados antigos usam a soma dos bairros) | há estratos, mas algum incompleto | — |
| 3 Bairros e sorteio | todo estrato tem bairros e sorteio válido (F-SOR-002) | algum estrato tem bairros | algum sorteio está desatualizado |
| 4 Consolidado | todo estrato tem dados de campo sem crítica (RN-CON) | algum estrato tem dados de campo | algum estrato com dados tem crítica |
| 5 Revisão | o usuário abriu a revisão com os índices à vista e os dados não mudaram desde então (F-JOR-009); ou a entrega já está concluída com os dados atuais | os dados mudaram depois da revisão | — |
| 6 Entrega | o arquivo `.lira`/`.lia` foi baixado com os dados atuais, ou o levantamento foi enviado com sucesso (data de envio registrada) ([arquivos](arquivos-svs.md) F-ARQ-004) | o arquivo baixado ficou desatualizado | — |

Uma etapa só pode ficar concluída se as anteriores estiverem concluídas; se não estiverem, ela
mostra a sua situação própria, mas não "Concluída".

O envio só conclui a Entrega se foi feito com o tipo atual (LIRAa ou LIA); envios anteriores a essa
regra, sem o tipo guardado, continuam valendo ([fluxo do LIA](fluxo-lia.md) F-LIA-004). No LIA, o
consolidado é um só, do município (F-LIA-001).

## F-JOR-003 — Próximo passo

O **próximo passo** é a primeira etapa, na ordem, que não está concluída. O texto do botão diz a
etapa e, no consolidado do LIRAa, o estrato: "Continuar: consolidado do estrato 2 de 4". Levantamento com todas
as etapas concluídas mostra "Enviado em dd/mm/aaaa".

## F-JOR-004 — Tela inicial

- Bloco **"Continue de onde parou"** com o levantamento alterado mais recentemente que não foi
  enviado, seu próximo passo e um botão que leva até ele.
- Cartão por levantamento: **município – UF** em destaque, período, tipo (LIRAa ou LIA), barra de
  progresso das etapas do tipo, 6 no LIRAa e 4 no LIA (cada segmento acessível por texto), situação e botão de próximo passo.
- **Estado vazio (primeiro uso):** bloco "Comece aqui" com as 6 etapas em ordem, cada uma com nome,
  o que se faz nela e "Saiba mais" para o artigo da [Ajuda](ajuda.md) (`liraa-e-lia`, `estratos`,
  `sorteio`, `consolidado`, `indices`, `entrega`); nota de que o LIA não tem estratos nem sorteio
  (4 etapas) e o botão "Novo levantamento" (o do título some, para não haver dois).
- Indicação permanente de que os dados ficam **salvos neste aparelho**.

## F-JOR-005 — Stepper nas telas do levantamento

As telas do levantamento mostram as etapas do tipo (6 no LIRAa, 4 no LIA) com número, nome e
situação, destacando a atual. A etapa atual é identificada pelo nome, porque o número muda com o
tipo. Cada etapa com tela leva até ela. Em tela larga (≥ 900 px) o stepper é uma coluna lateral; em tela
estreita, uma faixa horizontal rolável no topo.

## F-JOR-006 — Cadastro com busca de município

- Um único campo busca o município por **nome** (sem diferenciar acentos e maiúsculas) ou por
  **código IBGE**, mostrando até 8 resultados com nome, UF e código. Escolher um resultado preenche
  UF, nome e código.
- Ao informar o total de imóveis, o app mostra na hora o tipo de levantamento (RN-TIPO-001) e, no
  LIA, o percentual e os imóveis programados (RN-TIPO-002).
- No LIA, o app diz o que acontece depois ("330 imóveis programados, distribuídos por toda a área
  urbana… Não há estratos nem sorteio.") e avisa quando há dados do outro tipo guardados
  ([fluxo do LIA](fluxo-lia.md) F-LIA-002).

## F-JOR-007 — Data de envio

Ao enviar com sucesso, o app grava no levantamento local a data e hora do envio e o tipo com que
enviou (`enviadoComoTipo`), usados por F-JOR-002 e F-JOR-003. Ao baixar o arquivo para a vigilância, grava também a data e as linhas do
arquivo (`arquivoSVS`), para saber se ele ficou desatualizado ([arquivos](arquivos-svs.md) F-ARQ-004).

## F-JOR-008 — Barra de navegação do Wizard

Segue o componente [Wizard do Padrão Digital](https://www.gov.br/ds/components/wizard):

- O cabeçalho das telas da jornada tem só o menu, o título e "Salvo neste aparelho"; **não** tem
  Cancelar nem Salvar.
- No fim de cada tela, uma barra com **Sair** (terciário; "Cancelar" no cadastro, com aviso de
  perda), **Voltar** (secundário; não aparece no cadastro, que é a primeira etapa) e **Próximo**
  (primário, com o nome da próxima etapa: "Próximo: revisão", "Próximo: entrega"; na Entrega,
  última etapa, "Concluir", que volta à lista).
- No celular a barra fica fixa na base da tela.
- Como os dados são salvos no aparelho a cada alteração, Sair e Voltar não perdem trabalho; só o
  cadastro de um levantamento novo, ainda não salvo, pede confirmação.

## F-JOR-009 — Telas de Revisão e de Entrega

A revisão e a entrega deixam de ser um modal e viram etapas do Wizard, cada uma com a sua tela
(decisão do usuário em 2026-11-30: o modal fazia a Revisão aparecer concluída sem o usuário ter
revisado nada).

**Revisão** (`levantamentos/revisao/:id`):

- Mostra o resumo do levantamento (`ResumoIndicesComponent`): IIP e IB das duas espécies, ITR e,
  no LIRAa, os estratos por risco; no LIA, a amostra, a perda e o risco do município
  ([fluxo do LIA](fluxo-lia.md) F-LIA-004).
- Barra: Sair, Voltar (consolidado) e **"Próximo: entrega"**, desabilitado com o motivo enquanto o
  cadastro ou o consolidado não estiverem concluídos.
- **Abrir a tela** com os índices à vista grava `revisao: { revisadoEm, linhas }` no levantamento,
  com as linhas que o arquivo teria agora (as mesmas de F-ARQ-004); **Avançar** abre a Entrega.
  Atualização (2026-12-12): antes só o Avançar gravava, e quem ia à Entrega pelo painel de etapas
  achava o arquivo bloqueado sem saber por quê (P4 da [avaliação heurística](../../ux/avaliacao-heuristica-2026-12.md)). A Revisão fica concluída enquanto essas
  linhas forem iguais às atuais; se os dados mudarem, volta a "Em andamento" com o detalhe "Os dados
  mudaram: revise de novo".
- Levantamentos entregues antes desta regra (arquivo atual ou envio válido, sem `revisao`) contam a
  Revisão como concluída.

**Entrega** (`levantamentos/entrega/:id`):

- O que estava no modal: a seção "Arquivo para a vigilância" ([arquivos](arquivos-svs.md)
  F-ARQ-004) e o envio ao servidor (opcional, pede login).
- Situação da entrega no topo: o detalhe da etapa (ex.: "Arquivo gerado em 28/11/2026").
- Disponível com a Revisão concluída; senão, os botões ficam desabilitados com "Abra a revisão e confira
  os índices antes de entregar." e um link para a Revisão.
- Barra: Sair, Voltar (revisão) e **"Concluir"**, que volta à lista de levantamentos.

O modal de resumo continua só para "Ver índices do estrato", no consolidado do LIRAa.

**Critérios de aceite:**

1. Consolidado concluído e revisão não feita: a Revisão está "Não iniciada" e o próximo passo é
   "Continuar: revisão".
2. Avançar pela revisão conclui a Revisão e abre a Entrega; mudar um número do consolidado depois
   volta a Revisão para "Em andamento".
3. Na Entrega, baixar o arquivo conclui a Entrega (F-ARQ-004).

## F-JOR-010 — Lixeira

Os levantamentos ficam só no aparelho, e apagar um por engano não tem volta. Por isso excluir é em
dois passos (decisão do usuário em 2026-12-05): o levantamento vai para a **Lixeira** e só sai do
aparelho quando alguém o exclui de lá.

- **Mover para a lixeira:** botão com ícone de lixeira no cartão do levantamento, na tela inicial,
  com rótulo acessível "Mover {município} para a lixeira". Não pede confirmação, porque dá para
  voltar atrás: aparece o aviso "{município} foi para a lixeira." com o botão **"Desfazer"**.
- O levantamento na lixeira guarda a data em que foi movido (`lixeiraEm`) e some da lista, da busca e
  do bloco "Continue de onde parou". Continua na cópia de segurança ([F-BKP](copia-de-seguranca.md)).
- **Link "Lixeira (N)"** no fim da tela inicial, só quando houver algo na lixeira. Aparece também no
  estado vazio, quando todos os levantamentos estão na lixeira.
- **Tela da Lixeira** (`levantamentos/lixeira`): cada levantamento com município, período, tipo e
  "Na lixeira desde {data}", e dois botões:
  - **"Restaurar"** (secundário): o levantamento volta à lista como estava;
  - **"Excluir definitivamente"** (terciário, vermelho): pede confirmação num alerta "Excluir
    definitivamente", que avisa que o levantamento sai do aparelho e não pode ser recuperado, e que
    o que já foi enviado ao servidor continua lá. Botões "Cancelar" e "Excluir".
- Lixeira vazia: "A lixeira está vazia." e um link de volta para os levantamentos.
- A lixeira não se esvazia sozinha.

**Critérios de aceite:**

1. Mover para a lixeira tira o levantamento da lista e mostra "Lixeira (1)"; "Desfazer" o traz de
   volta.
2. Restaurar devolve o levantamento à lista com os dados e as etapas como estavam.
3. Excluir definitivamente, depois de confirmar, apaga o levantamento do aparelho; cancelar não muda
   nada.

## Fora do escopo da Fase 1

Separar as telas por etapa, revisão própria, geração do `.lira`/`.lia`, fluxo do LIA sem estratos,
ciclo do levantamento. Os arquivos ([arquivos para a vigilância](arquivos-svs.md)) e o LIA
([fluxo do LIA](fluxo-lia.md)) já foram implementados depois da Fase 1.
