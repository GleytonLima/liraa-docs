# Funcionalidad: registro de errores del servidor sin datos personales

- **Estado:** Aprobada e implementada en `liraa-backend-serverless` el 2026-12-03.
- **Base:** [cuenta y eliminación de datos](conta.md) (datos personales que guarda el servidor);
  [API de envíos](api-envios.md); [ADR-0005](../../adr/0005-backend-serverless-na-aws.md)
  (serverless en AWS).

## Contexto

Las tres Lambdas (validador, procesador y gestión) grababan en CloudWatch Logs el evento completo de
la solicitud y el cuerpo de cada envío. Así llegaban al registro el token de inicio de sesión, el
nombre, el correo electrónico y el identificador de quien enviaba. La eliminación de cuenta
(F-CONTA-001) borraba a la persona de la base de datos, pero no de esos registros. Además, nadie se
enteraba de una falla: un error 500 o un envío que no llegaba a la base de datos solo se veían cuando
alguien abría CloudWatch.

## F-LOG-001 — Una línea por hecho, solo con lo necesario

1. Cada línea del registro es un JSON con `nivel` (`info` o `erro`), `evento` (nombre corto, por
   ejemplo `envio.aceito`, `envio.gravado`, `rota.recusada`, `processador.falha`) y los campos que
   ayudan a investigar: organización, código del municipio, id del envío, ruta, estado HTTP,
   cantidad y código de la solicitud.
2. **Nunca** van al registro: token, claims, nombre, correo electrónico, identificador de la cuenta
   (`sub`, `Google_…`), encabezados ni el cuerpo del envío.
3. Un rechazo por el schema registra solo **dónde** y **qué regla** falló (`/dados/iip type`), nunca
   el valor escrito.
4. Implementación: `lambda/registro.js` (funciones `info` y `erro`). Las Lambdas no usan
   `console.log` directamente.

## F-LOG-002 — Protección contra descuidos

1. Los campos con nombre de dato personal (`email`, `nome`, `name`, `usuario`, `sub`, `username`,
   `claims`, `token`, `authorization`, `headers`, `body`, `corpo`, `registro`) se descartan, también
   dentro de objetos.
2. Todo texto pasa por una limpieza: el correo se vuelve `[e-mail]`, el token JWT `[token]` y el
   usuario de Google `[usuário]`. Los textos largos se cortan en 300 caracteres.
3. Las pruebas verifican que, en un envío aceptado, en un rechazo y en una falla, la salida no trae
   nada de la persona.

## F-LOG-003 — Falla inesperada

1. Una falla inesperada se registra con nivel `erro`: el tipo del error, el mensaje limpio y hasta 8
   líneas de la pila (archivo y línea del código).
2. **Validador y gestión** responden 500 con un mensaje genérico y el campo `codigo` (el id de la
   solicitud en la Lambda), que también aparece en el texto ("Código: …"). El texto interno del
   error no va a la app. Con el código, el soporte encuentra la línea en el registro.
3. **Procesador**: registra la falla con el número del intento y lanza un error nuevo, sin el texto
   original. La cola lo intenta dos veces más y, en la tercera falla, manda el mensaje a la DLQ
   (`liraa-registros-validados-dlq`), que lo guarda durante 14 días.
4. Los rechazos previstos (400, 403, 404, 409) son `info`, no `erro`.

## F-LOG-004 — Alertas por correo electrónico

1. Un filtro de métrica cuenta las líneas `ERROR` de las tres Lambdas (métrica
   `LIRAa/ErrosNoServidor`). La alarma `liraa-erros-no-servidor` se dispara con 1 error en 5 minutos.
2. La alarma `liraa-envio-na-dlq` se dispara cuando hay un mensaje en la DLQ, es decir, un envío
   perdido hasta que alguien lo reprocese. También avisa cuando la DLQ vuelve a quedar vacía.
3. Las dos alarmas avisan al tema SNS `liraa-alertas`. El correo suscrito viene del secret
   `ALERTAS_EMAIL` de GitHub, porque el repositorio es público. AWS envía un correo de confirmación la
   primera vez. Sin el secret, las alarmas existen, pero nadie recibe el aviso.
4. Los registros se guardan **30 días** en CloudWatch (antes eran 3). Como no tienen datos
   personales, la eliminación de cuenta no necesita borrarlos.
5. Infraestructura: `infra/alertas.tf`.

## Fuera del alcance

- Errores de la app en el dispositivo: la app funciona sin conexión y no envía errores al servidor.
- Mostrar el código del error 500 en la app: la app todavía muestra su propio mensaje de falla.
