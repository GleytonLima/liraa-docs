# Funcionalidad: organizaciones (multi-tenant self-service)

- **Estado:** Implementada el 2026-12-02 en `liraa-backend-serverless` y en `liraa-app` (incluye F-ORG-008).
- **Base:** [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md); [API de envíos](api-envios.md);
  [cuenta](conta.md); [perfil de país](perfil-pais.md) (F-PAIS-004).

## Contexto

Cada envío al servidor pertenece a una organización (una secretaría, una regional, un curso). Quien
crea la organización es su propietaria e invita al equipo por enlace. Una organización no ve los
datos de otra. Usar la app sin cuenta sigue igual: la organización solo importa para enviar y para
el panel.

## Roles

| | Propietario | Gestor | Agente |
|---|---|---|---|
| Enviar levantamientos | Sí | Sí | Sí |
| Panel de envíos y borrar envío | Sí | Sí | No |
| Invitar | Cualquier rol | Gestor o agente | No |
| Ver miembros e invitaciones; revocar invitación | Sí | Sí | No |
| Cambiar el rol de alguien, hacer propietario | Sí | No | No |
| Quitar miembro | Cualquiera | Solo agentes | No |
| Renombrar y borrar la organización | Sí | No | No |
| Salir de la organización | Sí, si no es el único propietario | Sí | Sí |

La organización **nunca queda sin propietario**: no se puede degradar, quitar ni sacar al último
propietario.

## F-ORG-001 — Crear organización

Cualquier persona con sesión iniciada crea una organización con **nombre** (3 a 80 caracteres),
**país principal** (solo el filtro inicial del panel; se aceptan envíos de cualquier país) y la marca
**capacitación** (opcional, mostrada como etiqueta). Quien la crea pasa a ser propietaria y la
organización pasa a ser la activa. Cada cuenta puede ser propietaria de hasta 10 organizaciones.

**Criterio de aceptación:** una cuenta nueva, sin ningún grupo en Cognito, crea "SES Colômbia
(treino)", y el envío de un levantamiento de Medellín ya funciona.

## F-ORG-002 — Organización activa

La app guarda en este dispositivo cuál organización está activa y la muestra en el menú de la cuenta.
El envío y el panel usan la activa. Con una sola, esa es la activa; al entrar en una nueva por la
invitación, la nueva pasa a ser la activa.

## F-ORG-003 — Invitaciones por enlace

1. El propietario o el gestor genera un enlace `https://liraa.maolabs.com.br/convite/<código>` con el
   rol y validez de **7 días**. El enlace sirve para varias personas hasta vencer o ser revocado.
2. Quien abre el enlace ve el nombre de la organización y el rol; sin sesión, primero inicia sesión y
   vuelve a la invitación. Al aceptar, pasa a ser miembro con ese rol. Quien ya es miembro sigue con
   el rol que tiene. Un enlace con código fuera del formato muestra "Invitación inválida o vencida"
   sin consultar al servidor.
3. El propietario y el gestor ven las invitaciones activas y pueden revocarlas.
4. Quien entra genera el aviso "entró en la organización" para los propietarios y gestores que lo
   activaron ([notificaciones](notificacoes.md), F-NOT-002).
5. La invitación vale mientras quien la creó pueda crearla: si la persona sale de la organización (o
   elimina la cuenta), sus invitaciones se revocan; si cambia su rol, se revocan las que el rol nuevo
   no permite crear (un gestor que pasa a agente pierde todas; un propietario que pasa a gestor, las
   de propietario).

**Criterios de aceptación:**

1. Un gestor no logra generar una invitación de propietario (400).
2. Una invitación vencida o revocada muestra "Invitación inválida o vencida" y no da acceso.
3. Después de que quien creó la invitación sale de la organización, la invitación muestra
   "Invitación inválida o vencida".

## F-ORG-004 — Miembros

El propietario y el gestor ven nombre, correo electrónico y rol de cada miembro. El propietario
cambia roles (incluso hace propietario a otro miembro, para vacaciones y ausencias) y quita miembros;
el gestor quita agentes. Cualquiera sale de la organización, menos el único propietario.

**Criterios de aceptación:** con dos propietarios, uno degrada al otro a gestor; con uno solo,
degradar al último propietario responde 409. Si los dos propietarios dejan de serlo al mismo tiempo,
uno de ellos recibe 409 y la organización sigue con propietario.

**Avisos de la organización.** El propietario y el gestor escriben avisos para el equipo en la
página de la organización, para enviar al momento o programar (una vez, cada semana o cada mes),
eligiendo los roles que reciben ([notificaciones](notificacoes.md), F-NOT-004).

## F-ORG-005 — Envío y panel

1. El envío lleva el `organizacao` (id) y el territorio (F-TER abajo). El servidor verifica que la
   persona es miembro de esa organización; si no, 403.
2. El panel (`GET /liraa?org=<id>`) y borrar envío exigen propietario o gestor de la organización.
   Filtros: país, región o municipio (al menos uno) y año, como en la [API de envíos](api-envios.md).
3. Borrar la organización (propietario, con confirmación digitando el nombre) borra sus envíos, sus
   miembros y sus invitaciones.

## F-ORG-008 — Descargar los envíos en CSV

En el panel de envíos, el propietario y el gestor tocan **Descargar CSV**: la app busca **todas** las
páginas de los filtros actuales (organización, país, región, municipio y año; de 100 en 100, hasta
5.000 envíos) y arma el archivo en el dispositivo, sin ruta nueva en el servidor.

- Una línea por envío: país, estado o región, municipio, código del municipio (`BR1302603`,
  `HN0801`), tipo, inicio, fin, IIP e IB de *Ae. aegypti* y *Ae. albopictus*, estratos por riesgo
  (bajo, medio, alto), recipientes A1 a E, enviado el y enviado por ("(cuenta eliminada)" cuando la
  cuenta fue eliminada, F-CONTA-001).
- Encabezado en el idioma de la app. En portugués y español, `;` y coma decimal (el Excel de esas
  regiones lo abre directo); en inglés, `,` y punto. UTF-8 con BOM, fechas `AAAA-MM-DD`, números con
  hasta 4 decimales.
- Nombre: `liraa-envios-<organizacao>-<pais>-<ano>.csv`, sin tildes ni espacios.
- Un texto que empieza con `=`, `+`, `-`, `@`, tabulación o retorno va con un apóstrofo delante, para
  que la hoja de cálculo muestre el texto en lugar de tratarlo como fórmula. Los números quedan como
  están.
- Sin envíos en los filtros, avisa en lugar de descargar un archivo vacío; con falla, avisa y no se
  descarga nada.

## F-TER — Territorio del envío

| Nivel | Brasil | Demás países |
|---|---|---|
| País | `BR` | sigla ISO: `HN`, `CO`… |
| Región | `BR` + 2 primeros dígitos del IBGE: `BR13` | P-code de la región: `HN08` |
| Municipio | `BR` + IBGE: `BR1302603` | P-code del municipio: `HN0801` |

La app envía `pais` y, fuera de Brasil, `municipio_codigo` y `regiao_codigo`. El servidor verifica que
el municipio empieza por la región y la región por el país (si no, 400). Sin `pais`, es Brasil.

## F-ORG-006 — Eliminación de cuenta

Antes de eliminar, el servidor verifica si la persona es la **única propietaria** de alguna
organización. Si lo es, responde 409 con los nombres, y la app pide hacer propietario a otro miembro
o borrar la organización. Si no lo es, sale de todas las organizaciones, anonimiza los envíos y borra
el inicio de sesión ([F-CONTA-001](conta.md)).

## F-ORG-007 — Migración

El script `liraa-backend-serverless/lambda/scripts/migrar-organizacao.js` crea la organización del
mantenedor (propietario por el `sub` de Cognito) y le pasa los envíos antiguos (claves solo con el
IBGE). Ejecutar una vez después del deploy; puede repetirse sin efecto.
