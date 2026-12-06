# Funcionalidade: notificações no aparelho

- **Status:** Aprovada em 2026-12-04.
- **Base:** [ADR-0020](../../adr/0020-notificacoes-com-web-push.md) (Web Push pela AWS);
  [organizações](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [API de envios](api-envios.md); [conta](conta.md); [registro de erros](registro-de-erros.md).

## Contexto

Dono e gestor só sabem que alguém entrou na organização ou que um município enviou o levantamento
quando abrem o app, e não têm como chamar a equipe (início do ciclo, reunião, prazo de envio) sem
sair do LIRAa. Três avisos resolvem isso: **entrada na organização**, **envio novo** e **avisos da
organização**, escritos por dono ou gestor e mandados na hora ou agendados. O app continua
funcionando sem eles: o aviso é um atalho, não o único caminho para a informação.

Os convites são por link (F-ORG-003) e o servidor não sabe quem recebeu o link. Por isso o aviso é
para quem convidou, quando alguém **entra**, e não para o convidado.

## F-NOT-001 — Ligar os avisos neste aparelho

1. Os avisos são **por aparelho** e **só com login**. No menu da conta, a ação **Avisos neste
   aparelho** abre um modal com três opções, todas desligadas no começo:
   - **Entradas na organização** (só aparece para quem é dono ou gestor de alguma organização);
   - **Envios novos da equipe** (idem);
   - **Avisos da organização** (todos).
2. Ligar a primeira opção pede a permissão do navegador (no Android, a do app). O pedido só acontece
   por essa ação, nunca ao abrir o app.
3. Permissão negada: o modal explica que os avisos estão bloqueados e como liberar nas configurações
   do navegador ou do Android; as opções ficam desligadas.
   O servidor aceita inscrições só dos serviços de push dos navegadores (Chrome e Android, Firefox,
   Edge, Safari); outro endereço responde 400.
4. Navegador sem suporte (por exemplo, Safari no iPhone sem o site instalado na tela inicial): o
   modal diz que este aparelho não recebe avisos e por quê, sem opções.
5. As escolhas valem para todas as organizações da pessoa. Desligar as três apaga a inscrição deste
   aparelho no servidor. Sair da conta também apaga a inscrição deste aparelho.
6. No máximo 10 aparelhos com avisos por pessoa (F-NOT-007).
7. **A inscrição se refaz sozinha.** Ao abrir o app com login, se este aparelho tem avisos ligados e
   a permissão continua concedida, o app confere a inscrição: se ela sumiu (atualização do app,
   dados do navegador apagados, serviço de push que a venceu), inscreve de novo sem pedir nada; e
   manda a inscrição ao servidor, que pode tê-la apagado ao receber 404 ou 410 (F-NOT-005). A
   mesma inscrição enviada de novo só atualiza o registro (não conta como aparelho novo).
8. **Avisos que pararam.** Se este aparelho tinha avisos ligados e a permissão deixou de estar
   concedida, o modal começa com o alerta "Os avisos deste aparelho pararam" e o que fazer:
   permissão de volta ao padrão → ligar de novo e salvar (o pedido aparece); permissão negada →
   o texto de avisos bloqueados (item 3 ou F-NOT-006).

**Critérios de aceite**

1. Abrir o app não mostra pedido de permissão.
2. Um agente (sem papel de dono ou gestor em nenhuma organização) vê só "Avisos da organização".
3. Depois de sair da conta, o aparelho não recebe mais avisos.
4. Com avisos ligados e permissão concedida, apagar a inscrição no servidor (ou no navegador) e
   abrir o app de novo faz o aparelho voltar a receber avisos, sem passar pelo modal.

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

## F-NOT-004 — Avisos da organização (na hora ou agendados)

1. Na página da organização, dono e gestor veem a seção **Avisos da organização**, com os avisos
   agendados e a ação **Novo aviso**. Agentes não veem a seção.
2. **Novo aviso** abre um modal com:
   - **Título** (obrigatório, até 60 caracteres) e **Mensagem** (obrigatória, até 200);
   - **Para quem**: caixas Donos, Gestores e Agentes, todas marcadas no começo (pelo menos uma);
   - **Quando**: **Enviar agora** ou **Agendar**, com data e hora (de 15 em 15 minutos, no fuso do
     aparelho de quem agenda) e **Repetir**: não repete, toda semana ou todo mês.
3. Recebem os membros com os papéis marcados que ligaram "Avisos da organização" em algum aparelho,
   **inclusive quem escreveu**, se ligou. O aviso mostra o título e a mensagem como foram escritos
   (não são traduzidos) e, tocado, abre a lista de levantamentos (`/levantamentos`).
4. **Enviar agora** manda na hora e informa a quantos aparelhos o aviso chegou ("Aviso enviado a 3
   aparelhos"); o aviso não fica guardado. No máximo 5 por organização em 24 horas (F-NOT-007).
5. **Agendado** sai no horário marcado, com atraso de até 15 minutos. O que repete:
   - **toda semana**: no mesmo dia da semana e horário;
   - **todo mês**: no mesmo dia do mês e horário; em mês sem esse dia (31 em abril), no último dia.
   Repetição só para quando alguém cancela.
6. A lista mostra, de cada aviso agendado: título, próximo envio (data e hora no fuso do aparelho),
   repetição e para quem. Dono e gestor **cancelam** qualquer aviso da organização (confirmação
   antes). Um aviso que não repete sai da lista depois de enviado.
7. No máximo **20 avisos agendados** por organização. Data no passado ou a mais de um ano é recusada.
8. O horário é guardado em UTC: em país com horário de verão, um aviso que repete pode sair uma hora
   antes ou depois quando o horário muda.

**Critérios de aceite**

1. Um aviso agendado para quinta às 9h00, toda semana, chega às quintas entre 9h00 e 9h15 a quem
   ligou "Avisos da organização" e tem um dos papéis marcados, e não chega aos demais.
2. Um aviso mensal agendado para o dia 31 sai em 30 de abril e em 31 de maio.
3. Excluir a organização apaga os seus avisos agendados.

## F-NOT-005 — Idioma, texto e privacidade

1. O texto dos avisos automáticos (entrada e envio) sai no idioma do app no aparelho (pt, es ou en),
   guardado na inscrição e atualizado quando a pessoa troca de idioma. Os avisos da organização saem
   como foram escritos.
2. O conteúdo do aviso viaja cifrado de ponta a ponta (Web Push); o serviço de push do navegador
   não o lê. O aviso de entrada leva o nome de quem entrou, que donos e gestores já veem na lista de
   membros (F-ORG-004).
3. O registro do servidor (F-LOG) guarda só quantos avisos saíram e quantos falharam, por evento;
   nunca o endpoint, as chaves ou o texto.
4. Inscrição que o serviço de push responde como vencida (404 ou 410) é apagada.
5. Excluir a conta (F-CONTA-001) apaga as inscrições da pessoa; sair de uma organização para os
   avisos dela (os destinatários saem da lista de membros na hora do envio).
6. Os avisos saem com **urgência alta** (Web Push, RFC 8030): com urgência normal, o Android em
   repouso segura o aviso até o aparelho acordar.

## F-NOT-006 — Android (TWA)

1. O pacote da Play passa a usar a **delegação de notificações** do Android Browser Helper: o aviso
   aparece com o nome e o ícone do LIRAa, e o pedido de permissão (Android 13+) é do app.
2. Isso exige um pacote novo (`versionCode` maior) enviado à Play. Até a atualização, a TWA antiga
   mostra os avisos como do Chrome, se o Chrome tiver permissão.
3. **Texto próprio no app Android.** Aberto pelo app da Play (TWA), o modal troca a explicação de
   avisos bloqueados por passos do Android: Configurações → Apps → LIRAa → Notificações → permitir;
   depois **fechar o app por completo** (Forçar parada) e abrir de novo, porque o Chrome só relê a
   permissão do app ao reabrir; por fim, ligar os avisos no modal.
4. No app Android, com avisos disponíveis, o modal lembra de deixar a bateria do LIRAa em
   **Sem restrições**: com a economia de bateria, o Android pode descartar avisos com a tela
   bloqueada.
5. O app reconhece que foi aberto pela TWA pelo endereço de origem `android-app://` da primeira
   página, e lembra disso até a aba fechar.

## F-NOT-007 — Limites contra abuso

O custo dos avisos é quase zero (cota gratuita da AWS; o serviço de push do navegador não cobra). Os
limites protegem as **pessoas** de avisos demais (uma conta de gestor invadida, um clique repetido) e
o LIRAa de ser marcado como spam pelo navegador.

1. **Enviar agora**: no máximo **5 por organização em 24 horas**, contadas para trás a partir do
   envio (janela que corre, não o dia do calendário: assim não depende do fuso). O sexto é recusado
   e o modal diz quando o próximo pode sair: **"Limite de 5 avisos em 24 horas. O próximo pode sair a
   partir de {data e hora}."** (no fuso e no idioma do aparelho). Os avisos agendados não entram
   nessa conta: já têm o limite de 20 por organização (F-NOT-004) e repetem no máximo por semana.
   Avisos automáticos (entrada, envio novo) também não: só existem quando há uma ação real.
2. **Aparelhos por pessoa**: no máximo **10 com avisos ligados**. Ligar no 11º apaga a inscrição
   mais antiga (aquele aparelho para de receber, sem aviso). Atualizar as escolhas de um aparelho já
   inscrito não conta como novo.
3. **Chamadas à API**: a API inteira aceita até **20 requisições por segundo, com picos de 50**
   (limite do API Gateway, para todas as rotas e pessoas juntas). Acima disso a resposta é 429 e o
   app mostra o erro genérico ("tente de novo"). O uso normal fica muito abaixo.

**Critérios de aceite**

1. Cinco "Enviar agora" seguidos na mesma organização saem; o sexto é recusado com a hora em que o
   primeiro completa 24 horas, e nenhum aparelho recebe esse sexto aviso.
2. Na mesma organização, um aviso agendado ainda sai depois de cinco "Enviar agora".
3. Ligar os avisos num 11º aparelho deixa a pessoa com 10 inscrições, sem a mais antiga.

## Modelo (servidor)

- Inscrição: PK `USUARIO#<sub>`, SK `PUSH#<hash do endpoint>`
  (`{endpoint, chaves, idioma, entradas, envios, organizacao, criadaEm}`).
- Aviso agendado: PK `ORG#<org>`, SK `AVISO#<id>`
  (`{titulo, mensagem, papeis, repeticao, proximo, dia, criadoPor, criadoEm}`; `proximo` em UTC,
  `dia` é o dia do mês original, para o mensal) e, para o agendamento, um item por horário:
  PK `AGENDA#<horário UTC de 15 em 15 min>`, SK `ORG#<org>#AVISO#<id>`.
- Limite do "Enviar agora" (F-NOT-007): PK `ORG#<org>`, SK `LIMITE#AGORA`
  (`{envios: [horários UTC das últimas 24 h], versao}`; gravação condicionada à `versao` lida, para
  dois envios ao mesmo tempo não passarem do limite).
- Rotas novas (autenticadas): `PUT /avisos` (cria ou atualiza a inscrição deste aparelho),
  `DELETE /avisos` (apaga); dono ou gestor: `GET` e `POST /organizacoes/<id>/avisos` (lista;
  manda agora ou agenda) e `DELETE /organizacoes/<id>/avisos/<aviso>` (cancela).
- O processador (envio novo), a aceitação do convite (entrada), a rota de aviso (enviar agora) e uma
  Lambda agendada a cada 15 minutos (avisos agendados) montam a lista de destinatários a partir dos
  membros da organização e mandam os avisos.

## Fora do escopo

- Avisos por e-mail ou SMS.
- Avisar o convidado (o convite continua por link).
- Lembrete de levantamento parado no aparelho (dados que só existem offline).
- Escolher avisos por organização (as escolhas valem para todas).
