# ADR-0011: Navegador do PC como alvo principal, distribuído como PWA

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova
- **Altera:** a prioridade de dispositivo da [ADR-0003](0003-app-ionic-angular-offline-first.md)
  (a tecnologia e o offline-first continuam valendo)

## Contexto

O app foi desenhado para celular (telas de uma coluna para 375 px). A análise do fluxo real do
LIRAa/LIA ([decisões de experiência](../ux/decisoes-de-experiencia.md#quem-usa-e-onde)) mostra que o usuário
principal é o **coordenador municipal**. Ele monta estratos e bairros, faz o sorteio e transcreve
o consolidado a partir do boletim de papel dos agentes, quase sempre num **computador** da
secretaria. O agente em campo usa papel.

O projeto já gera uma aplicação web e já é um PWA: tem service worker (`angular.json`,
`"serviceWorker": true`), manifest em modo `standalone` e publicação no Firebase Hosting. Só a
navegação lateral (`ion-split-pane`) se adapta a telas largas; as telas de conteúdo não.

## Decisão

1. O **navegador do PC** (Chrome/Edge, telas a partir de 1366 × 768) é o alvo principal de
   experiência. O celular é alvo secundário e deve continuar bom, sem ser uma versão espremida.
2. A distribuição principal é a **versão web instalável como PWA**, com ícone na área de trabalho,
   janela própria e uso offline. O app Android via Capacitor continua existindo, mas não é
   prioridade.
3. O layout é **responsivo por pontos de quebra**: 1 coluna abaixo de 900 px; lista e detalhe
   lado a lado a partir de 900 px. Dados principais nunca são editados em modal flutuante.
4. A navegação por **teclado** é requisito: ordem de Tab igual à do boletim, Enter avança, atalhos
   para próximo e anterior estrato.

## Alternativas consideradas

- **Manter o celular como alvo principal** — contraria quem de fato usa o app na maior parte do
  tempo.
- **App desktop nativo (Electron/Tauri)** — repetiria o modelo de instalador do programa oficial,
  que o projeto quer superar; o PWA já instala e funciona offline sem isso.
- **Reescrever com outro framework** — o problema é de layout, não de tecnologia.

## Consequências

- O plano de experiência e as specs de funcionalidade passam a desenhar primeiro a tela larga.
- Testes de usabilidade incluem PC com teclado e mouse, além de celular.
- O armazenamento local precisa ser persistente também no navegador do PC (pedido de
  `navigator.storage.persist()`), pois limpar o navegador apagaria o trabalho.
- O app Android pode ser descontinuado no futuro, se a Fase 0 de entrevistas confirmar que ninguém
  o usa; isso exigiria nova ADR.

## Atualização (2026-12-02)

O Android não foi descontinuado: passou a ser uma TWA do próprio PWA
([ADR-0017](0017-android-como-twa.md)), atualizada a cada deploy do site.

## Referências

- [ux/decisoes-de-experiencia.md](../ux/decisoes-de-experiencia.md)
- `liraa-app/angular.json`, `liraa-app/src/manifest.webmanifest`, `liraa-app/src/app/app.component.html`
