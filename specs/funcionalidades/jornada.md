# Funcionalidade: jornada do levantamento (Fase 1)

- **Status:** Implementada no `liraa-app` (2026-11-28), validada em tela de PC (1366 px) e de
  celular (375 px)
- **Base:** [plano de experiência](../../ux/plano-experiencia.md) seções 4, 5.1 e 5.2;
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md); [ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md).
- **Regras de domínio usadas:** RN-TIPO-001, RN-TIPO-002, RN-CON-001 a RN-CON-003, RN-GER-003.

## Objetivo

O usuário sempre sabe em que etapa está cada levantamento, o que falta e qual é o próximo passo.

## F-JOR-001 — Etapas

O levantamento LIRAa tem 6 etapas, nesta ordem:

| # | Etapa | Tela na Fase 1 |
|---|---|---|
| 1 | Cadastro | `levantamentos/gerenciar/:id` (dados gerais) |
| 2 | Plano amostral | `levantamentos/plano/:id` (desde a Fase 2) |
| 3 | Bairros e sorteio | `levantamentos/sorteio/:id` |
| 4 | Consolidado | `levantamentos/registrar/:id` |
| 5 | Revisão | resumo do levantamento (modal de envio) |
| 6 | Entrega | arquivo `.lira`/`.lia` e envio ao servidor (modal de revisão) |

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
| 5 Revisão | o consolidado está concluído | — | — |
| 6 Entrega | o arquivo `.lira`/`.lia` foi baixado com os dados atuais, ou o levantamento foi enviado com sucesso (data de envio registrada) ([arquivos](arquivos-svs.md) F-ARQ-004) | o arquivo baixado ficou desatualizado | — |

Uma etapa só pode ficar concluída se as anteriores estiverem concluídas; se não estiverem, ela
mostra a sua situação própria, mas não "Concluída".

## F-JOR-003 — Próximo passo

O **próximo passo** é a primeira etapa, na ordem, que não está concluída. O texto do botão diz a
etapa e, no consolidado, o estrato: "Continuar: consolidado do estrato 2 de 4". Levantamento com todas
as etapas concluídas mostra "Enviado em dd/mm/aaaa".

## F-JOR-004 — Tela inicial

- Bloco **"Continue de onde parou"** com o levantamento alterado mais recentemente que não foi
  enviado, seu próximo passo e um botão que leva até ele.
- Cartão por levantamento: **município – UF** em destaque, período, tipo (LIRAa ou LIA), barra de
  progresso das 6 etapas (cada segmento acessível por texto), situação e botão de próximo passo.
- **Estado vazio:** explica o que o app faz e oferece "Novo levantamento".
- Indicação permanente de que os dados ficam **salvos neste aparelho**.

## F-JOR-005 — Stepper nas telas do levantamento

As telas do levantamento mostram as 6 etapas com número, nome e situação, destacando a atual. Cada
etapa com tela leva até ela. Em tela larga (≥ 900 px) o stepper é uma coluna lateral; em tela
estreita, uma faixa horizontal rolável no topo.

## F-JOR-006 — Cadastro com busca de município

- Um único campo busca o município por **nome** (sem diferenciar acentos e maiúsculas) ou por
  **código IBGE**, mostrando até 8 resultados com nome, UF e código. Escolher um resultado preenche
  UF, nome e código.
- Ao informar o total de imóveis, o app mostra na hora o tipo de levantamento (RN-TIPO-001) e, no
  LIA, o percentual e os imóveis programados (RN-TIPO-002).
- Na Fase 1 o fluxo do LIA continua usando estratos; o app avisa que o fluxo próprio do LIA (sem
  estratos) vem numa fase seguinte.

## F-JOR-007 — Data de envio

Ao enviar com sucesso, o app grava no levantamento local a data e hora do envio, usada por
F-JOR-002 e F-JOR-003. Ao baixar o arquivo para a vigilância, grava também a data e as linhas do
arquivo (`arquivoSVS`), para saber se ele ficou desatualizado ([arquivos](arquivos-svs.md) F-ARQ-004).

## F-JOR-008 — Barra de navegação do Wizard

Segue o componente [Wizard do Padrão Digital](https://www.gov.br/ds/components/wizard):

- O cabeçalho das telas da jornada tem só o menu, o título e "Salvo neste aparelho"; **não** tem
  Cancelar nem Salvar.
- No fim de cada tela, uma barra com **Sair** (terciário; "Cancelar" no cadastro, com aviso de
  perda), **Voltar** (secundário; não aparece no cadastro, que é a primeira etapa) e **Próximo**
  (primário, com o nome da próxima etapa; no consolidado, "Revisar e enviar").
- No celular a barra fica fixa na base da tela.
- Como os dados são salvos no aparelho a cada alteração, Sair e Voltar não perdem trabalho; só o
  cadastro de um levantamento novo, ainda não salvo, pede confirmação.

## Fora do escopo da Fase 1

Separar as telas por etapa, revisão própria, geração do `.lira`/`.lia`, fluxo do LIA sem estratos,
ciclo do levantamento. Os arquivos estão em [arquivos para a vigilância](arquivos-svs.md) e o LIA em
[fluxo do LIA](fluxo-lia.md) (propostas).
