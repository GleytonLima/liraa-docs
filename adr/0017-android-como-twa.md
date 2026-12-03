# ADR-0017: Publicar o Android como TWA do PWA, no lugar do app Capacitor

- **Status:** Aceita
- **Data:** 2026-12-01
- **Decisores:** Gleyton Lima
- **Tipo:** Nova
- **Substitui em parte:** [ADR-0003](0003-app-ionic-angular-offline-first.md) (o empacotamento Android
  com Capacitor; o app Ionic/Angular offline-first continua)

## Contexto

O app Android (`com.maolabs.liraa`, "LIRAa Fácil") é um pacote Capacitor: o build web vai **dentro**
do APK. Cada mudança no app precisa de novo AAB assinado e nova publicação na Play; a versão da
loja (1.2, `versionCode 3`, abril de 2025) está muito atrás do site — sem LIA, Revisão, Entrega,
idiomas nem perfil de país. O navegador do PC já é o alvo principal e o app é distribuído como PWA
([ADR-0011](0011-pc-como-alvo-principal-pwa.md)), com service worker e aviso de versão nova.

## Decisão

O Android passa a ser uma **Trusted Web Activity (TWA)** que abre `https://liraa.maolabs.com.br` em
tela cheia no Chrome do aparelho, com a biblioteca `android-browser-helper` do Google. O projeto
fica em `liraa-app/twa/`, com o **mesmo pacote** (`com.maolabs.liraa`) e a **mesma chave de upload**,
para chegar como atualização do app existente. A TWA usa o domínio próprio `liraa.maolabs.com.br`
(CNAME para o Firebase Hosting), e não `liraa-app.web.app`: trocar o endereço depois exigiria nova
versão na loja e faria o usuário perder de novo o que guardou no aparelho. O site prova que o app é dele pelo arquivo
`/.well-known/assetlinks.json` (Digital Asset Links). Depois desta publicação, mudanças no app
chegam ao Android pelo deploy do site, sem nova versão na loja.

## Alternativas consideradas

- **Continuar com o Capacitor e publicar a cada mudança**: o que temos hoje; a versão da loja fica
  sempre atrás.
- **Capacitor com `server.url` apontando para o site**: atualiza sozinho, mas a WebView não é o
  caminho recomendado pelo Google para um PWA (risco de "funcionalidade mínima" na revisão), a
  primeira abertura precisa de internet e o login nativo do Cognito teria de ser refeito.
- **Atualização "over the air" do Capacitor (Capgo, Appflow)**: serviço pago ou a manter, para
  resolver o que o PWA já resolve.

## Consequências

- Positivas: um só app (o site); o Android recebe cada deploy; o service worker dá o mesmo offline do
  navegador; o login é o mesmo do site.
- Negativas / custos:
  - **Os levantamentos guardados no app Capacitor não migram**: ficam no armazenamento da WebView
    do app antigo, e a TWA usa o do Chrome para `liraa.maolabs.com.br`. Quem atualizar perde o que não
    tiver enviado ou baixado. Mitigação: avisar nas notas da versão ("envie ou baixe os
    levantamentos antes de atualizar").
  - Precisa do Chrome (ou navegador compatível com TWA) no aparelho; sem ele, abre em aba comum.
  - Sem `assetlinks.json` válido, o app abre com a barra de endereço. O arquivo precisa da
    impressão digital SHA-256 da **chave de assinatura do Google Play** (Play Console → Integridade
    do app), além da chave de upload.
  - Mudar ícone, nome ou permissões ainda exige publicar na loja.
  - O armazenamento do navegador é separado por endereço: quem usa o site em `liraa-app.web.app`
    não vê esses levantamentos em `liraa.maolabs.com.br`. Os dois endereços continuam no ar; o
    `web.app` não é redirecionado enquanto houver dados locais nele.
- O que passa a ser necessário: `assetlinks.json` publicado no Firebase (serve nos dois
  endereços) (o `firebase.json` deixa de
  ignorar `.well-known`); o endereço `https://liraa.maolabs.com.br` nas URLs de retorno do
  Cognito; o projeto `android/` do Capacitor pode ser removido depois da primeira
  versão TWA publicada.

## Atualização (2026-12-02)

O projeto `android/` do Capacitor, o `capacitor.config.ts` e as dependências `@capacitor/*` saíram
do `liraa-app`, junto com o código que só servia ao app nativo (armazenamento do login no
Preferences e retorno do login por `com.maolabs.liraa://`). O Android é só a TWA em `twa/`.

## Referências

- Trusted Web Activity: https://developer.chrome.com/docs/android/trusted-web-activity
- android-browser-helper: https://github.com/GoogleChrome/android-browser-helper
- Digital Asset Links: https://developers.google.com/digital-asset-links
