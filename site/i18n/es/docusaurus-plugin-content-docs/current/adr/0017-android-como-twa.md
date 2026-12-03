# ADR-0017: Publicar Android como TWA de la PWA, en lugar de la app Capacitor

- **Estado:** Aceptada
- **Fecha:** 2026-12-01
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva
- **Sustituye en parte:** [ADR-0003](0003-app-ionic-angular-offline-first.md) (el empaquetado Android
  con Capacitor; la app Ionic/Angular offline-first sigue)

## Contexto

La app Android (`com.maolabs.liraa`, "LIRAa Fácil") es un paquete Capacitor: el build web va **dentro**
del APK. Cada cambio en la app necesita un nuevo AAB firmado y una nueva publicación en Play; la versión de la
tienda (1.2, `versionCode 3`, abril de 2025) está muy por detrás del sitio — sin LIA, Revisión, Entrega,
idiomas ni perfil de país. El navegador de la PC ya es el objetivo principal y la app se distribuye como PWA
([ADR-0011](0011-pc-como-alvo-principal-pwa.md)), con service worker y aviso de versión nueva.

## Decisión

Android pasa a ser una **Trusted Web Activity (TWA)** que abre `https://liraa.maolabs.com.br` en
pantalla completa en el Chrome del dispositivo, con la biblioteca `android-browser-helper` de Google. El proyecto
queda en `liraa-app/twa/`, con el **mismo paquete** (`com.maolabs.liraa`) y la **misma clave de carga**,
para llegar como actualización de la app existente. La TWA usa el dominio propio `liraa.maolabs.com.br`
(CNAME a Firebase Hosting), y no `liraa-app.web.app`: cambiar la dirección después exigiría una nueva
versión en la tienda y haría que el usuario perdiera de nuevo lo que guardó en el dispositivo. El sitio prueba que la app es suya mediante el archivo
`/.well-known/assetlinks.json` (Digital Asset Links). Después de esta publicación, los cambios en la app
llegan a Android mediante el deploy del sitio, sin nueva versión en la tienda.

## Alternativas consideradas

- **Seguir con Capacitor y publicar en cada cambio**: lo que tenemos hoy; la versión de la tienda queda
  siempre atrás.
- **Capacitor con `server.url` apuntando al sitio**: se actualiza solo, pero la WebView no es el
  camino recomendado por Google para una PWA (riesgo de "funcionalidad mínima" en la revisión), la
  primera apertura necesita internet y el inicio de sesión nativo de Cognito tendría que rehacerse.
- **Actualización "over the air" de Capacitor (Capgo, Appflow)**: servicio pago o que mantener, para
  resolver lo que la PWA ya resuelve.

## Consecuencias

- Positivas: una sola app (el sitio); Android recibe cada deploy; el service worker da el mismo offline que el
  navegador; el inicio de sesión es el mismo del sitio.
- Negativas / costos:
  - **Los levantamientos guardados en la app Capacitor no migran**: quedan en el almacenamiento de la WebView
    de la app antigua, y la TWA usa el de Chrome para `liraa.maolabs.com.br`. Quien actualice pierde lo que no
    haya enviado o descargado. Mitigación: avisar en las notas de la versión ("envíe o descargue los
    levantamientos antes de actualizar").
  - Necesita Chrome (o un navegador compatible con TWA) en el dispositivo; sin él, abre en una pestaña común.
  - Sin un `assetlinks.json` válido, la app abre con la barra de direcciones. El archivo necesita la
    huella digital SHA-256 de la **clave de firma de Google Play** (Play Console → Integridad
    de la app), además de la clave de carga.
  - Cambiar ícono, nombre o permisos todavía exige publicar en la tienda.
  - El almacenamiento del navegador está separado por dirección: quien usa el sitio en `liraa-app.web.app`
    no ve esos levantamientos en `liraa.maolabs.com.br`. Las dos direcciones siguen en línea; la de
    `web.app` no se redirige mientras haya datos locales en ella.
- Lo que pasa a ser necesario: `assetlinks.json` publicado en Firebase (se sirve en las dos
  direcciones) (`firebase.json` deja de
  ignorar `.well-known`); la dirección `https://liraa.maolabs.com.br` en las URL de retorno de
  Cognito; el proyecto `android/` de Capacitor puede eliminarse después de la primera
  versión TWA publicada.

## Actualización (2026-12-02)

El proyecto `android/` de Capacitor, el `capacitor.config.ts` y las dependencias `@capacitor/*`
salieron de `liraa-app`, junto con el código que solo servía a la app nativa (almacenamiento del
inicio de sesión en Preferences y retorno del inicio de sesión por `com.maolabs.liraa://`). Android
es solo la TWA en `twa/`.

## Referencias

- Trusted Web Activity: https://developer.chrome.com/docs/android/trusted-web-activity
- android-browser-helper: https://github.com/GoogleChrome/android-browser-helper
- Digital Asset Links: https://developers.google.com/digital-asset-links
