# ADR-0003: App en Ionic + Angular + Capacitor, offline-first

- **Estado:** Aceptada
- **Fecha:** 2023 (registrada el 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroactiva
- **Modificada por:** [ADR-0011](0011-pc-como-alvo-principal-pwa.md) (prioridad de dispositivo)
- **Sustituida en parte por:** [ADR-0017](0017-android-como-twa.md) (empaquetado Android)

## Contexto

El Sistema LIRAa/LIA oficial es un programa de escritorio para Windows, distribuido como instalador y
operado por técnicos municipales. El TCC propuso sustituirlo por una aplicación accesible en cualquier
dispositivo (requisito no funcional de portabilidad). El trabajo de campo de LIRAa ocurre en
lugares con conexión inestable, y el inicio de sesión solo es necesario para enviar los datos.

## Decisión

El frontend es una SPA en **Angular** con componentes **Ionic** y empaquetado nativo mediante
**Capacitor** (Android). El estado se gestiona con **NgRx**. Los levantamientos quedan en el
almacenamiento local del dispositivo (`@ionic/storage-angular`); el usuario solo necesita conexión e
inicio de sesión al momento del envío. La versión web se publica en Firebase Hosting.

## Alternativas consideradas

*(inferido — el TCC no registra alternativas)*

- **App nativa (Kotlin/Swift)** — dos bases de código y sin versión web.
- **Flutter / React Native** — el autor ya dominaba Angular.

## Consecuencias

- Un solo código para web y Android.
- Los datos de levantamientos aún no enviados existen solo en el dispositivo: limpiar el navegador
  borra el trabajo. No hay sincronización ni respaldo.
- La pantalla inicial (`/levantamentos`) muestra solo datos locales; los datos enviados aparecen en
  `/levantamentos/admin`, restringido al grupo `admin-group`.

## Actualización (2026-12-02)

Android pasó a ser una TWA del sitio ([ADR-0017](0017-android-como-twa.md)); Capacitor ya no se
publica. La pantalla `/levantamentos/admin` muestra los envíos de la organización activa a propietarios y
gestores, con descarga en CSV ([ADR-0018](0018-organizacoes-multi-tenant.md)); el grupo
`admin-group` ya no existe.

## Referencias

- TCC, secciones 1.3.2 (requisitos no funcionales) y 2.3 (proyecto de interfaz).
- `liraa-app/package.json`, `liraa-app/capacitor.config.ts`, `liraa-app/firebase.json`.
