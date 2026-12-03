# ADR-0011: Navegador de la PC como objetivo principal, distribuido como PWA

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva
- **Modifica:** la prioridad de dispositivo de la [ADR-0003](0003-app-ionic-angular-offline-first.md)
  (la tecnología y el offline-first siguen vigentes)

## Contexto

La app fue diseñada para celular (pantallas de una columna para 375 px). El análisis del flujo real del
LIRAa/LIA ([decisiones de experiencia](../ux/decisoes-de-experiencia.md#quem-usa-e-onde)) muestra que el usuario
principal es el **coordinador municipal**. Él arma estratos y barrios, hace el sorteo y transcribe
el consolidado a partir del boletín en papel de los agentes, casi siempre en una **computadora** de la
secretaría. El agente en campo usa papel.

El proyecto ya genera una aplicación web y ya es una PWA: tiene service worker (`angular.json`,
`"serviceWorker": true`), manifest en modo `standalone` y publicación en Firebase Hosting. Solo la
navegación lateral (`ion-split-pane`) se adapta a pantallas anchas; las pantallas de contenido no.

## Decisión

1. El **navegador de la PC** (Chrome/Edge, pantallas a partir de 1366 × 768) es el objetivo principal de
   experiencia. El celular es objetivo secundario y debe seguir siendo bueno, sin ser una versión comprimida.
2. La distribución principal es la **versión web instalable como PWA**, con ícono en el escritorio,
   ventana propia y uso offline. La app Android vía Capacitor sigue existiendo, pero no es
   prioridad.
3. El diseño es **responsivo por puntos de quiebre**: 1 columna por debajo de 900 px; lista y detalle
   lado a lado a partir de 900 px. Los datos principales nunca se editan en un modal flotante.
4. La navegación por **teclado** es requisito: orden de Tab igual al del boletín, Enter avanza, atajos
   para el estrato siguiente y el anterior.

## Alternativas consideradas

- **Mantener el celular como objetivo principal** — contradice a quien de hecho usa la app la mayor parte del
  tiempo.
- **App de escritorio nativa (Electron/Tauri)** — repetiría el modelo de instalador del programa oficial,
  que el proyecto quiere superar; la PWA ya se instala y funciona offline sin eso.
- **Reescribir con otro framework** — el problema es de diseño, no de tecnología.

## Consecuencias

- El plan de experiencia y las specs de funcionalidad pasan a diseñar primero la pantalla ancha.
- Las pruebas de usabilidad incluyen PC con teclado y mouse, además de celular.
- El almacenamiento local debe ser persistente también en el navegador de la PC (pedido de
  `navigator.storage.persist()`), ya que limpiar el navegador borraría el trabajo.
- La app Android puede descontinuarse en el futuro, si la Fase 0 de entrevistas confirma que nadie
  la usa; eso exigiría una nueva ADR.

## Actualización (2026-12-02)

Android no se descontinuó: pasó a ser una TWA de la propia PWA
([ADR-0017](0017-android-como-twa.md)), actualizada en cada deploy del sitio.

## Referencias

- [ux/decisoes-de-experiencia.md](../ux/decisoes-de-experiencia.md)
- `liraa-app/angular.json`, `liraa-app/src/manifest.webmanifest`, `liraa-app/src/app/app.component.html`
