# ADR-0003: App em Ionic + Angular + Capacitor, offline-first

- **Status:** Aceita
- **Data:** 2023 (registrada em 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroativa
- **Alterada por:** [ADR-0011](0011-pc-como-alvo-principal-pwa.md) (prioridade de dispositivo)
- **Substituída em parte por:** [ADR-0017](0017-android-como-twa.md) (empacotamento Android)

## Contexto

O Sistema LIRAa/LIA oficial é um programa desktop para Windows, distribuído como instalador e
operado por técnicos municipais. O TCC propôs substituí-lo por uma aplicação acessível em qualquer
dispositivo (requisito não funcional de portabilidade). O trabalho de campo do LIRAa acontece em
locais com conexão instável, e o login só é necessário para enviar os dados.

## Decisão

O frontend é uma SPA em **Angular** com componentes **Ionic** e empacotamento nativo via
**Capacitor** (Android). O estado é gerenciado com **NgRx**. Os levantamentos ficam no
armazenamento local do dispositivo (`@ionic/storage-angular`); o usuário só precisa de conexão e
login no momento do envio. A versão web é publicada no Firebase Hosting.

## Alternativas consideradas

*(inferido — o TCC não registra alternativas)*

- **App nativo (Kotlin/Swift)** — duas bases de código e sem versão web.
- **Flutter / React Native** — o autor já tinha domínio de Angular.

## Consequências

- Um só código para web e Android.
- Os dados de levantamentos ainda não enviados existem só no dispositivo: limpar o navegador
  apaga o trabalho. Não há sincronização nem backup.
- A tela inicial (`/levantamentos`) mostra apenas dados locais; os dados enviados aparecem em
  `/levantamentos/admin`, restrito ao grupo `admin-group`.

## Atualização (2026-12-02)

O Android passou a ser uma TWA do site ([ADR-0017](0017-android-como-twa.md)); o Capacitor não é
mais publicado. A tela `/levantamentos/admin` mostra os envios da organização ativa a donos e
gestores, com download em CSV ([ADR-0018](0018-organizacoes-multi-tenant.md)); o grupo
`admin-group` não existe mais.

## Referências

- TCC, seções 1.3.2 (requisitos não funcionais) e 2.3 (projeto de interface).
- `liraa-app/package.json`, `liraa-app/capacitor.config.ts`, `liraa-app/firebase.json`.
