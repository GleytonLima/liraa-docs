# Funcionalidade: notificações no aparelho

- **Status:** Aprovada em 2026-12-04.
- **Base:** [ADR-0020](../../adr/0020-notificacoes-com-web-push.md) (Web Push pela AWS);
  [organizações](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [API de envios](api-envios.md); [conta](conta.md); [registro de erros](registro-de-erros.md).

## Contexto

Dono e gestor só sabem que alguém entrou na organização ou que um município enviou o levantamento
quando abrem o app, e ninguém lembra a equipe de que um ciclo vai começar. Três avisos resolvem
isso: **entrada na organização**, **envio novo** e **lembrete de ciclo**. O app continua funcionando
sem eles: o aviso é um atalho, não o único caminho para a informação.

Os convites são por link (F-ORG-003) e o servidor não sabe quem recebeu o link. Por isso o aviso é
para quem convidou, quando alguém **entra**, e não para o convidado.

## F-NOT-001 — Ligar os avisos neste aparelho

1. Os avisos são **por aparelho** e **só com login**. No menu da conta, a ação **Avisos neste
   aparelho** abre um modal com três opções, todas desligadas no começo:
   - **Entradas na organização** (só aparece para quem é dono ou gestor de alguma organização);
   - **Envios novos da equipe** (idem);
   - **Lembretes de ciclo** (todos).
2. Ligar a primeira opção pede a permissão do navegador (no Android, a do app). O pedido só acontece
   por essa ação, nunca ao abrir o app.
3. Permissão negada: o modal explica que os avisos estão bloqueados e como liberar nas configurações
   do navegador ou do Android; as opções ficam desligadas.
4. Navegador sem suporte (por exemplo, Safari no iPhone sem o site instalado na tela inicial): o
   modal diz que este aparelho não recebe avisos e por quê, sem opções.
5. As escolhas valem para todas as organizações da pessoa. Desligar as três apaga a inscrição deste
   aparelho no servidor. Sair da conta também apaga a inscrição deste aparelho.

**Critérios de aceite**

1. Abrir o app não mostra pedido de permissão.
2. Um agente (sem papel de dono ou gestor em nenhuma organização) vê só "Lembretes de ciclo".
3. Depois de sair da conta, o aparelho não recebe mais avisos.

## F-NOT-002 — Entrada na organização

1. Quando alguém aceita um convite e **vira membro** (F-ORG-003), donos e gestores da organização
   que ligaram "Entradas na organização" recebem: **"{nome} entrou em {organização} como {papel}"**.
   Quem já era membro e abriu o link de novo não gera aviso.
2. Tocar no aviso abre a organização (`/organizacoes/<id>`).

## F-NOT-003 — Envio novo

1. Quando um envio é **gravado** (depois do processador, não ao ser aceito pela API), donos e gestores
   da organização que ligaram "Envios novos da equipe" recebem:
   **"{município} – {região}: {LIRAa|LIA} de {mês/ano do início} recebido. IIP {iip}%."**
   O índice é o do envio (`iip_aegypti`), formatado no idioma do aparelho; o servidor não calcula
   risco (a classificação é da calculadora, ADR-0004).
2. Quem fez o envio não recebe aviso do próprio envio.
3. Avisos de envio da mesma organização **se substituem** na bandeja (mesma etiqueta): 30 envios no
   dia deixam um aviso só, o do último envio.
4. Tocar no aviso abre o painel de envios da organização (`/levantamentos/admin`, com ela ativa).

## F-NOT-004 — Calendário de ciclos e lembrete

1. Na página da organização, dono e gestor marcam os **meses de ciclo** (de janeiro a dezembro,
   quantos quiserem; nenhum marcado no começo). Agentes veem os meses, sem editar.
2. **7 dias antes do dia 1** de cada mês marcado, os membros que ligaram "Lembretes de ciclo"
   recebem: **"O ciclo de {mês} de {organização} começa em 7 dias."** Tocar abre a lista de
   levantamentos (`/levantamentos`).
3. O lembrete sai uma vez por dia, às 12h UTC (manhã nas Américas, tarde na África e em Portugal,
   noite em Timor-Leste). Sem meses marcados, não há lembrete.

**Critério de aceite:** com março marcado, o lembrete chega em 22 de fevereiro (23 em ano
bissexto: o servidor conta 7 dias pela data) a quem o ligou, e não chega a quem não ligou.

## F-NOT-005 — Idioma, texto e privacidade

1. O texto do aviso sai no idioma do app no aparelho (pt, es ou en), guardado na inscrição e
   atualizado quando a pessoa troca de idioma.
2. O conteúdo do aviso viaja cifrado de ponta a ponta (Web Push); o serviço de push do navegador
   não o lê. O aviso de entrada leva o nome de quem entrou, que donos e gestores já veem na lista de
   membros (F-ORG-004).
3. O registro do servidor (F-LOG) guarda só quantos avisos saíram e quantos falharam, por evento;
   nunca o endpoint, as chaves ou o texto.
4. Inscrição que o serviço de push responde como vencida (404 ou 410) é apagada.
5. Excluir a conta (F-CONTA-001) apaga as inscrições da pessoa; sair de uma organização para os
   avisos dela (os destinatários saem da lista de membros na hora do envio).

## F-NOT-006 — Android (TWA)

1. O pacote da Play passa a usar a **delegação de notificações** do Android Browser Helper: o aviso
   aparece com o nome e o ícone do LIRAa, e o pedido de permissão (Android 13+) é do app.
2. Isso exige um pacote novo (`versionCode` maior) enviado à Play. Até a atualização, a TWA antiga
   mostra os avisos como do Chrome, se o Chrome tiver permissão.

## Modelo (servidor)

- Inscrição: PK `USUARIO#<sub>`, SK `PUSH#<hash do endpoint>`
  (`{endpoint, chaves, idioma, entradas, envios, lembretes, criadaEm}`).
- Meses de ciclo: campo `ciclos` (lista de 1 a 12) no `META` da organização e, para o agendamento,
  um item por mês: PK `CICLO#<mês>`, SK `ORG#<org>`.
- Rotas novas (autenticadas): `PUT /avisos` (cria ou atualiza a inscrição deste aparelho),
  `DELETE /avisos` (apaga), `PUT /organizacoes/<id>/ciclos` (dono ou gestor).
- O processador (envio novo), a aceitação do convite (entrada) e uma Lambda agendada diária
  (lembrete) montam a lista de destinatários a partir dos membros da organização e mandam os avisos.

## Fora do escopo

- Avisos por e-mail ou SMS.
- Avisar o convidado (o convite continua por link).
- Lembrete de levantamento parado no aparelho (dados que só existem offline).
- Escolher avisos por organização (as escolhas valem para todas).
