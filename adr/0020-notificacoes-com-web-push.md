# ADR-0020: Notificações com Web Push enviado pela AWS, sem Firebase Cloud Messaging

- **Status:** Aceita
- **Data:** 2026-12-04
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

Dono e gestor de uma organização ([ADR-0018](0018-organizacoes-multi-tenant.md)) só descobrem que
alguém entrou pelo convite ou que um município enviou o levantamento quando abrem o app. E não têm
como chamar a equipe (início do ciclo, reunião, prazo) pelo LIRAa. Avisos no aparelho, inclusive
agendados, resolvem isso.

O app é um PWA ([ADR-0011](0011-pc-como-alvo-principal-pwa.md)) e, no Android, uma TWA que abre o
site no Chrome ([ADR-0017](0017-android-como-twa.md)). Nos dois casos, a notificação chega pelo
service worker do site, que o app já tem (`ngsw-worker.js`). O que muda é **quem manda** o aviso ao
serviço de push do navegador.

## Decisão

1. O servidor manda os avisos pelo **Web Push padrão** (RFC 8030, com chaves VAPID, RFC 8292), de uma
   Lambda, com a biblioteca `web-push`. Não usamos o Firebase Cloud Messaging.
2. O app usa o `SwPush` do Angular (o mesmo service worker de hoje) para pedir a permissão e criar a
   inscrição. A inscrição (endpoint e chaves) fica no DynamoDB, ligada à pessoa.
3. A chave privada VAPID fica num secret do GitHub e vai para a Lambda por variável do Terraform,
   como os demais segredos; a chave pública vai no build do app.
4. Os avisos agendados ficam no DynamoDB, indexados pelo horário (de 15 em 15 minutos), e uma Lambda
   disparada pelo EventBridge a cada 15 minutos manda os do horário. Descartamos um agendamento por
   aviso no EventBridge Scheduler: mais permissões e um recurso por aviso para criar e apagar, por
   uma precisão de minuto que um aviso de equipe não precisa.
5. Na TWA, ligamos a **delegação de notificações** do Android Browser Helper: o aviso aparece como do
   LIRAa, com o ícone do app, e o Android 13+ pede a permissão `POST_NOTIFICATIONS` em nome do app.
   Isso exige um novo pacote na Play.

## Alternativas consideradas

- **Firebase Cloud Messaging**: funciona na web e na TWA, mas acrescenta um projeto Firebase de
  mensagens, o SDK no app (que tem service worker próprio e briga com o do Angular) e uma conta de
  serviço do Google na AWS. Só se paga com um app nativo, que não temos.
- **Amazon SNS mobile push**: fala com o FCM e o APNs, não com o Web Push dos navegadores.
- **E-mail (Amazon SES)**: alcança quem não instalou o app, mas exige liberação do SES e chega
  misturado na caixa de entrada; a ADR-0018 já o descartou para convites.
- **Aviso agendado só no aparelho**: navegadores não garantem acordar o app fechado numa data;
  sem servidor, o lembrete falha justamente quando é necessário.

## Consequências

- Positivas: tudo fica na AWS e no service worker que já existe; sem SDK novo nem conta nova; o
  mesmo código serve ao PC, à TWA e ao Android sem instalação.
- Negativas / custos: uma tabela de inscrições para manter (inscrições vencidas voltam 404/410 e são
  apagadas); a chave VAPID não pode ser trocada sem perder todas as inscrições; novo pacote na Play
  para a delegação.
- Riscos: no iPhone, só recebe quem instalou o site na tela inicial (iOS 16.4+); no PC, só com o
  navegador aberto ou em segundo plano. O aviso é um complemento: nada depende só dele.

## Referências

- Spec: [notificações](../specs/funcionalidades/notificacoes.md);
  [organizações](../specs/funcionalidades/organizacoes.md); [conta](../specs/funcionalidades/conta.md).
- RFC 8030 (Generic Event Delivery Using HTTP Push) e RFC 8292 (VAPID).
- Android Browser Helper: notification delegation em Trusted Web Activities.
