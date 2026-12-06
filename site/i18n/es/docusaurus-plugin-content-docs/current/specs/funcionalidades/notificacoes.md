# Funcionalidad: notificaciones en el dispositivo

- **Estado:** Aprobada el 2026-12-04.
- **Base:** [ADR-0020](../../adr/0020-notificacoes-com-web-push.md) (Web Push por AWS);
  [organizaciones](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [API de envíos](api-envios.md); [cuenta](conta.md); [registro de errores](registro-de-erros.md).

## Contexto

El propietario y el gestor solo saben que alguien entró en la organización o que un municipio envió
el levantamiento cuando abren la app, y no tienen cómo convocar al equipo (inicio del ciclo,
reunión, plazo de envío) sin salir de LIRAa. Tres avisos resuelven esto: **entrada en la
organización**, **envío nuevo** y **avisos de la organización**, escritos por el propietario o el
gestor y enviados al momento o programados. La app sigue funcionando sin ellos: el aviso es un
atajo, no el único camino hacia la información.

Las invitaciones son por enlace (F-ORG-003) y el servidor no sabe quién recibió el enlace. Por eso
el aviso es para quien invitó, cuando alguien **entra**, y no para el invitado.

## F-NOT-001 — Activar los avisos en este dispositivo

1. Los avisos son **por dispositivo** y **solo con sesión iniciada**. En el menú de la cuenta, la
   acción **Avisos en este dispositivo** abre un modal con tres opciones, todas desactivadas al
   principio:
   - **Entradas en la organización** (solo aparece para quien es propietario o gestor de alguna
     organización);
   - **Envíos nuevos del equipo** (ídem);
   - **Avisos de la organización** (todos).
2. Activar la primera opción pide el permiso del navegador (en Android, el de la app). La solicitud
   solo ocurre por esta acción, nunca al abrir la app.
3. Permiso denegado: el modal explica que los avisos están bloqueados y cómo habilitarlos en la
   configuración del navegador o de Android; las opciones quedan desactivadas.
   El servidor acepta suscripciones solo de los servicios de push de los navegadores (Chrome y
   Android, Firefox, Edge, Safari); otra dirección responde 400.
4. Navegador sin soporte (por ejemplo, Safari en iPhone sin el sitio instalado en la pantalla de
   inicio): el modal dice que este dispositivo no recibe avisos y por qué, sin opciones.
5. Las elecciones valen para todas las organizaciones de la persona. Desactivar las tres borra la
   suscripción de este dispositivo en el servidor. Cerrar sesión también borra la suscripción de
   este dispositivo.
6. Como máximo 10 dispositivos con avisos por persona (F-NOT-007).
7. **La suscripción se rehace sola.** Al abrir la app con sesión iniciada, si este dispositivo tiene
   avisos activados y el permiso sigue concedido, la app revisa la suscripción: si desapareció
   (actualización de la app, datos del navegador borrados, servicio de push que la venció), se
   suscribe de nuevo sin pedir nada; y envía la suscripción al servidor, que puede haberla borrado
   al recibir 404 o 410 (F-NOT-005). La misma suscripción enviada de nuevo solo actualiza el
   registro (no cuenta como dispositivo nuevo).
8. **Avisos que se detuvieron.** Si este dispositivo tenía avisos activados y el permiso dejó de
   estar concedido, el modal empieza con la alerta "Los avisos de este dispositivo se detuvieron" y
   qué hacer: permiso de vuelta al valor predeterminado → activar de nuevo y guardar (aparece la
   solicitud); permiso denegado → el texto de avisos bloqueados (ítem 3 o F-NOT-006).

**Criterios de aceptación**

1. Abrir la app no muestra solicitud de permiso.
2. Un agente (sin rol de propietario ni gestor en ninguna organización) ve solo "Avisos de la
   organización".
3. Después de cerrar sesión, el dispositivo ya no recibe avisos.
4. Con avisos activados y permiso concedido, borrar la suscripción en el servidor (o en el
   navegador) y abrir la app de nuevo hace que el dispositivo vuelva a recibir avisos, sin pasar
   por el modal.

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

## F-NOT-004 — Avisos de la organización (al momento o programados)

1. En la página de la organización, el propietario y el gestor ven la sección **Avisos de la
   organización**, con los avisos programados y la acción **Nuevo aviso**. Los agentes no ven la
   sección.
2. **Nuevo aviso** abre un modal con:
   - **Título** (obligatorio, hasta 60 caracteres) y **Mensaje** (obligatorio, hasta 200);
   - **Para quién**: casillas Propietarios, Gestores y Agentes, todas marcadas al principio (al
     menos una);
   - **Cuándo**: **Enviar ahora** o **Programar**, con fecha y hora (cada 15 minutos, en la zona
     horaria del dispositivo de quien programa) y **Repetir**: no se repite, cada semana o cada mes.
3. Reciben los miembros con los roles marcados que activaron "Avisos de la organización" en algún
   dispositivo, **incluso quien lo escribió**, si lo activó. El aviso muestra el título y el mensaje
   tal como fueron escritos (no se traducen) y, al tocarlo, abre la lista de levantamientos
   (`/levantamentos`).
4. **Enviar ahora** lo manda al momento e informa a cuántos dispositivos llegó el aviso ("Aviso
   enviado a 3 dispositivos"); el aviso no queda guardado. Como máximo 5 por organización en 24
   horas (F-NOT-007).
5. **Programado** sale a la hora marcada, con un retraso de hasta 15 minutos. Lo que se repite:
   - **cada semana**: el mismo día de la semana y a la misma hora;
   - **cada mes**: el mismo día del mes y a la misma hora; en un mes sin ese día (31 en abril), el
     último día.
   La repetición solo se detiene cuando alguien la cancela.
6. La lista muestra, de cada aviso programado: título, próximo envío (fecha y hora en la zona
   horaria del dispositivo), repetición y para quién. El propietario y el gestor **cancelan**
   cualquier aviso de la organización (con confirmación previa). Un aviso que no se repite sale de
   la lista después de enviado.
7. Como máximo **20 avisos programados** por organización. Una fecha en el pasado o a más de un año
   se rechaza.
8. La hora se guarda en UTC: en un país con horario de verano, un aviso que se repite puede salir
   una hora antes o después cuando cambia el horario.

**Criterios de aceptación**

1. Un aviso programado para el jueves a las 9h00, cada semana, llega los jueves entre las 9h00 y
   las 9h15 a quien activó "Avisos de la organización" y tiene uno de los roles marcados, y no llega
   a los demás.
2. Un aviso mensual programado para el día 31 sale el 30 de abril y el 31 de mayo.
3. Eliminar la organización borra sus avisos programados.

## F-NOT-005 — Idioma, texto y privacidad

1. El texto de los avisos automáticos (entrada y envío) sale en el idioma de la app en el
   dispositivo (pt, es o en), guardado en la suscripción y actualizado cuando la persona cambia de
   idioma. Los avisos de la organización salen tal como fueron escritos.
2. El contenido del aviso viaja cifrado de extremo a extremo (Web Push); el servicio de push del
   navegador no lo lee. El aviso de entrada lleva el nombre de quien entró, que los propietarios y
   gestores ya ven en la lista de miembros (F-ORG-004).
3. El registro del servidor (F-LOG) guarda solo cuántos avisos salieron y cuántos fallaron, por
   evento; nunca el endpoint, las claves ni el texto.
4. La suscripción que el servicio de push responde como vencida (404 o 410) se borra.
5. Eliminar la cuenta (F-CONTA-001) borra las suscripciones de la persona; salir de una
   organización detiene sus avisos (los destinatarios salen de la lista de miembros en el momento
   del envío).
6. Los avisos salen con **urgencia alta** (Web Push, RFC 8030): con urgencia normal, Android en
   reposo retiene el aviso hasta que el dispositivo se activa.

## F-NOT-006 — Android (TWA)

1. El paquete de Play pasa a usar la **delegación de notificaciones** de Android Browser Helper: el
   aviso aparece con el nombre y el ícono de LIRAa, y la solicitud de permiso (Android 13+) es de la
   app.
2. Esto exige un paquete nuevo (`versionCode` mayor) enviado a Play. Hasta la actualización, la TWA
   antigua muestra los avisos como de Chrome, si Chrome tiene permiso.
3. **Texto propio en la app Android.** Abierto desde la app de Play (TWA), el modal cambia la
   explicación de avisos bloqueados por pasos de Android: Ajustes → Apps → LIRAa → Notificaciones →
   permitir; después **cerrar la app por completo** (Forzar detención) y abrirla de nuevo, porque
   Chrome solo vuelve a leer el permiso de la app al reabrir; por último, activar los avisos en el
   modal.
4. En la app Android, con avisos disponibles, el modal recuerda dejar la batería de LIRAa en
   **Sin restricciones**: con el ahorro de batería, Android puede descartar avisos con la pantalla
   bloqueada.
5. La app reconoce que fue abierta por la TWA por la dirección de origen `android-app://` de la
   primera página, y lo recuerda hasta que se cierra la pestaña.

## F-NOT-007 — Límites contra abusos

El costo de los avisos es casi cero (cuota gratuita de AWS; el servicio push del navegador no
cobra). Los límites protegen a las **personas** de demasiados avisos (una cuenta de gestor
comprometida, un clic repetido) y evitan que el navegador marque el LIRAa como spam.

1. **Enviar ahora**: como máximo **5 por organización en 24 horas**, contadas hacia atrás desde el
   envío (ventana móvil, no el día del calendario: así no depende de la zona horaria). El sexto se
   rechaza y el modal dice cuándo puede salir el próximo: **"Límite de 5 avisos en 24 horas. El
   próximo puede salir a partir de {fecha y hora}."** (en la zona horaria y el idioma del
   dispositivo). Los avisos programados no entran en esa cuenta: ya tienen el límite de 20 por
   organización (F-NOT-004) y se repiten como máximo cada semana. Los avisos automáticos (entrada,
   envío nuevo) tampoco: solo existen cuando hay una acción real.
2. **Dispositivos por persona**: como máximo **10 con avisos activados**. Activarlos en el 11.º
   borra la suscripción más antigua (ese dispositivo deja de recibir, sin aviso). Actualizar las
   opciones de un dispositivo ya suscrito no cuenta como nuevo.
3. **Llamadas a la API**: la API entera acepta hasta **20 solicitudes por segundo, con picos de 50**
   (límite del API Gateway, para todas las rutas y personas juntas). Por encima, la respuesta es 429
   y el app muestra el error genérico ("inténtelo de nuevo"). El uso normal queda muy por debajo.

**Criterios de aceptación**

1. Cinco "Enviar ahora" seguidos en la misma organización salen; el sexto se rechaza con la hora en
   que el primero cumple 24 horas, y ningún dispositivo recibe ese sexto aviso.
2. En la misma organización, un aviso programado sigue saliendo después de cinco "Enviar ahora".
3. Activar los avisos en un 11.º dispositivo deja a la persona con 10 suscripciones, sin la más
   antigua.

## Modelo (servidor)

- Suscripción: PK `USUARIO#<sub>`, SK `PUSH#<hash do endpoint>`
  (`{endpoint, chaves, idioma, entradas, envios, organizacao, criadaEm}`).
- Aviso programado: PK `ORG#<org>`, SK `AVISO#<id>`
  (`{titulo, mensagem, papeis, repeticao, proximo, dia, criadoPor, criadoEm}`; `proximo` en UTC,
  `dia` es el día del mes original, para el mensual) y, para la programación, un ítem por hora:
  PK `AGENDA#<horário UTC de 15 em 15 min>`, SK `ORG#<org>#AVISO#<id>`.
- Límite de "Enviar ahora" (F-NOT-007): PK `ORG#<org>`, SK `LIMITE#AGORA`
  (`{envios: [horas UTC de las últimas 24 h], versao}`; escritura condicionada a la `versao` leída,
  para que dos envíos al mismo tiempo no pasen del límite).
- Rutas nuevas (autenticadas): `PUT /avisos` (crea o actualiza la suscripción de este dispositivo),
  `DELETE /avisos` (la borra); propietario o gestor: `GET` y `POST /organizacoes/<id>/avisos`
  (lista; envía ahora o programa) y `DELETE /organizacoes/<id>/avisos/<aviso>` (cancela).
- El procesador (envío nuevo), la aceptación de la invitación (entrada), la ruta de aviso (enviar
  ahora) y una Lambda programada cada 15 minutos (avisos programados) arman la lista de
  destinatarios a partir de los miembros de la organización y mandan los avisos.

## Fuera del alcance

- Avisos por correo electrónico o SMS.
- Avisar al invitado (la invitación sigue siendo por enlace).
- Recordatorio de levantamiento detenido en el dispositivo (datos que solo existen offline).
- Elegir avisos por organización (las elecciones valen para todas).
