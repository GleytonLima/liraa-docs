# ADR-0020: Notificaciones con Web Push enviado por AWS, sin Firebase Cloud Messaging

- **Estado:** Aceptada
- **Fecha:** 2026-12-04
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

El propietario y el gestor de una organización ([ADR-0018](0018-organizacoes-multi-tenant.md)) solo
descubren que alguien entró por la invitación o que un municipio envió el levantamiento cuando abren
la app. Y no tienen cómo convocar al equipo (inicio del ciclo, reunión, plazo) desde LIRAa. Los
avisos en el dispositivo, incluso programados, resuelven esto.

La app es una PWA ([ADR-0011](0011-pc-como-alvo-principal-pwa.md)) y, en Android, una TWA que abre
el sitio en Chrome ([ADR-0017](0017-android-como-twa.md)). En los dos casos, la notificación llega
por el service worker del sitio, que la app ya tiene (`ngsw-worker.js`). Lo que cambia es **quién
manda** el aviso al servicio de push del navegador.

## Decisión

1. El servidor manda los avisos por el **Web Push estándar** (RFC 8030, con claves VAPID, RFC 8292),
   desde una Lambda, con la biblioteca `web-push`. No usamos Firebase Cloud Messaging.
2. La app usa el `SwPush` de Angular (el mismo service worker de hoy) para pedir el permiso y crear
   la suscripción. La suscripción (endpoint y claves) queda en DynamoDB, vinculada a la persona.
3. La clave privada VAPID queda en un secret de GitHub y llega a la Lambda por variable de
   Terraform, como los demás secretos; la clave pública va en el build de la app.
4. Los avisos programados quedan en DynamoDB, indexados por la hora (cada 15 minutos), y una Lambda
   disparada por EventBridge cada 15 minutos envía los de esa hora. Descartamos una programación por
   aviso en EventBridge Scheduler: más permisos y un recurso por aviso para crear y borrar, por una
   precisión de minuto que un aviso de equipo no necesita.
5. En la TWA, activamos la **delegación de notificaciones** de Android Browser Helper: el aviso
   aparece como de LIRAa, con el ícono de la app, y Android 13+ pide el permiso
   `POST_NOTIFICATIONS` en nombre de la app. Esto exige un nuevo paquete en Play.

## Alternativas consideradas

- **Firebase Cloud Messaging**: funciona en la web y en la TWA, pero agrega un proyecto Firebase de
  mensajería, el SDK en la app (que tiene service worker propio y choca con el de Angular) y una
  cuenta de servicio de Google en AWS. Solo vale la pena con una app nativa, que no tenemos.
- **Amazon SNS mobile push**: habla con FCM y APNs, no con el Web Push de los navegadores.
- **Correo electrónico (Amazon SES)**: alcanza a quien no instaló la app, pero exige la habilitación
  de SES y llega mezclado en la bandeja de entrada; la ADR-0018 ya lo descartó para invitaciones.
- **Aviso programado solo en el dispositivo**: los navegadores no garantizan despertar la app
  cerrada en una fecha; sin servidor, el recordatorio falla justamente cuando hace falta.

## Consecuencias

- Positivas: todo queda en AWS y en el service worker que ya existe; sin SDK nuevo ni cuenta nueva;
  el mismo código sirve para la PC, la TWA y Android sin instalación.
- Negativas / costos: una tabla de suscripciones que mantener (las suscripciones vencidas responden
  404/410 y se borran); la clave VAPID no puede cambiarse sin perder todas las suscripciones; nuevo
  paquete en Play para la delegación.
- Riesgos: en iPhone, solo recibe quien instaló el sitio en la pantalla de inicio (iOS 16.4+); en la
  PC, solo con el navegador abierto o en segundo plano. El aviso es un complemento: nada depende
  solo de él.

## Referencias

- Spec: [notificaciones](../specs/funcionalidades/notificacoes.md);
  [organizaciones](../specs/funcionalidades/organizacoes.md); [cuenta](../specs/funcionalidades/conta.md).
- RFC 8030 (Generic Event Delivery Using HTTP Push) y RFC 8292 (VAPID).
- Android Browser Helper: notification delegation en Trusted Web Activities.
