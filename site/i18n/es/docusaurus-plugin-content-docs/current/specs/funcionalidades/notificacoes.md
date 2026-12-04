# Funcionalidad: notificaciones en el dispositivo

- **Estado:** Aprobada el 2026-12-04.
- **Base:** [ADR-0020](../../adr/0020-notificacoes-com-web-push.md) (Web Push por AWS);
  [organizaciones](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [API de envíos](api-envios.md); [cuenta](conta.md); [registro de errores](registro-de-erros.md).

## Contexto

El propietario y el gestor solo saben que alguien entró en la organización o que un municipio envió
el levantamiento cuando abren la app, y nadie le recuerda al equipo que un ciclo va a empezar. Tres
avisos resuelven esto: **entrada en la organización**, **envío nuevo** y **recordatorio de ciclo**.
La app sigue funcionando sin ellos: el aviso es un atajo, no el único camino hacia la información.

Las invitaciones son por enlace (F-ORG-003) y el servidor no sabe quién recibió el enlace. Por eso
el aviso es para quien invitó, cuando alguien **entra**, y no para el invitado.

## F-NOT-001 — Activar los avisos en este dispositivo

1. Los avisos son **por dispositivo** y **solo con sesión iniciada**. En el menú de la cuenta, la
   acción **Avisos en este dispositivo** abre un modal con tres opciones, todas desactivadas al
   principio:
   - **Entradas en la organización** (solo aparece para quien es propietario o gestor de alguna
     organización);
   - **Envíos nuevos del equipo** (ídem);
   - **Recordatorios de ciclo** (todos).
2. Activar la primera opción pide el permiso del navegador (en Android, el de la app). La solicitud
   solo ocurre por esta acción, nunca al abrir la app.
3. Permiso denegado: el modal explica que los avisos están bloqueados y cómo habilitarlos en la
   configuración del navegador o de Android; las opciones quedan desactivadas.
4. Navegador sin soporte (por ejemplo, Safari en iPhone sin el sitio instalado en la pantalla de
   inicio): el modal dice que este dispositivo no recibe avisos y por qué, sin opciones.
5. Las elecciones valen para todas las organizaciones de la persona. Desactivar las tres borra la
   suscripción de este dispositivo en el servidor. Cerrar sesión también borra la suscripción de
   este dispositivo.

**Criterios de aceptación**

1. Abrir la app no muestra solicitud de permiso.
2. Un agente (sin rol de propietario ni gestor en ninguna organización) ve solo "Recordatorios de
   ciclo".
3. Después de cerrar sesión, el dispositivo ya no recibe avisos.

## F-NOT-002 — Entrada en la organización

1. Cuando alguien acepta una invitación y **pasa a ser miembro** (F-ORG-003), los propietarios y
   gestores de la organización que activaron "Entradas en la organización" reciben:
   **"{nome} entró en {organização} como {papel}"**. Quien ya era miembro y abrió el enlace de nuevo
   no genera aviso.
2. Tocar el aviso abre la organización (`/organizacoes/<id>`).

## F-NOT-003 — Envío nuevo

1. Cuando un envío se **graba** (después del procesador, no al ser aceptado por la API), los
   propietarios y gestores de la organización que activaron "Envíos nuevos del equipo" reciben:
   **"{município} – {região}: {LIRAa|LIA} de {mês/ano do início} recibido. IIP {iip}%."**
   El índice es el del envío (`iip_aegypti`), con el formato del idioma del dispositivo; el servidor
   no calcula riesgo (la clasificación es de la calculadora, ADR-0004).
2. Quien hizo el envío no recibe aviso de su propio envío.
3. Los avisos de envío de la misma organización **se reemplazan** en la bandeja (misma etiqueta): 30
   envíos en el día dejan un solo aviso, el del último envío.
4. Tocar el aviso abre el panel de envíos de la organización (`/levantamentos/admin`, con ella
   activa).

## F-NOT-004 — Calendario de ciclos y recordatorio

1. En la página de la organización, el propietario y el gestor marcan los **meses de ciclo** (de
   enero a diciembre, cuantos quieran; ninguno marcado al principio). Los agentes ven los meses, sin
   editar.
2. **7 días antes del día 1** de cada mes marcado, los miembros que activaron "Recordatorios de
   ciclo" reciben: **"El ciclo de {mês} de {organização} empieza en 7 días."** Tocarlo abre la
   lista de levantamientos (`/levantamentos`).
3. El recordatorio sale una vez al día, a las 12h UTC (mañana en las Américas, tarde en África y en
   Portugal, noche en Timor Oriental). Sin meses marcados, no hay recordatorio.

**Criterio de aceptación:** con marzo marcado, el recordatorio llega el 22 de febrero (el 23 en año
bisiesto: el servidor cuenta 7 días por la fecha) a quien lo activó, y no llega a quien no lo activó.

## F-NOT-005 — Idioma, texto y privacidad

1. El texto del aviso sale en el idioma de la app en el dispositivo (pt, es o en), guardado en la
   suscripción y actualizado cuando la persona cambia de idioma.
2. El contenido del aviso viaja cifrado de extremo a extremo (Web Push); el servicio de push del
   navegador no lo lee. El aviso de entrada lleva el nombre de quien entró, que los propietarios y
   gestores ya ven en la lista de miembros (F-ORG-004).
3. El registro del servidor (F-LOG) guarda solo cuántos avisos salieron y cuántos fallaron, por
   evento; nunca el endpoint, las claves ni el texto.
4. La suscripción que el servicio de push responde como vencida (404 o 410) se borra.
5. Eliminar la cuenta (F-CONTA-001) borra las suscripciones de la persona; salir de una
   organización detiene sus avisos (los destinatarios salen de la lista de miembros en el momento
   del envío).

## F-NOT-006 — Android (TWA)

1. El paquete de Play pasa a usar la **delegación de notificaciones** de Android Browser Helper: el
   aviso aparece con el nombre y el ícono de LIRAa, y la solicitud de permiso (Android 13+) es de la
   app.
2. Esto exige un paquete nuevo (`versionCode` mayor) enviado a Play. Hasta la actualización, la TWA
   antigua muestra los avisos como de Chrome, si Chrome tiene permiso.

## Modelo (servidor)

- Suscripción: PK `USUARIO#<sub>`, SK `PUSH#<hash do endpoint>`
  (`{endpoint, chaves, idioma, entradas, envios, lembretes, criadaEm}`).
- Meses de ciclo: campo `ciclos` (lista de 1 a 12) en el `META` de la organización y, para la
  programación, un ítem por mes: PK `CICLO#<mês>`, SK `ORG#<org>`.
- Rutas nuevas (autenticadas): `PUT /avisos` (crea o actualiza la suscripción de este dispositivo),
  `DELETE /avisos` (la borra), `PUT /organizacoes/<id>/ciclos` (propietario o gestor).
- El procesador (envío nuevo), la aceptación de la invitación (entrada) y una Lambda programada
  diaria (recordatorio) arman la lista de destinatarios a partir de los miembros de la organización
  y mandan los avisos.

## Fuera del alcance

- Avisos por correo electrónico o SMS.
- Avisar al invitado (la invitación sigue siendo por enlace).
- Recordatorio de levantamiento detenido en el dispositivo (datos que solo existen offline).
- Elegir avisos por organización (las elecciones valen para todas).
