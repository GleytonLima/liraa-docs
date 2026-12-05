# Funcionalidad: cuenta y eliminación de datos

- **Estado:** Implementada el 2026-12-02 (F-CONTA-001 a 003).
- **Base:** [ADR-0007](../../adr/0007-autenticacao-com-cognito.md) (Cognito); [API de envíos](api-envios.md);
  [organizaciones](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [ayuda](ajuda.md). Exigencia de Google Play para apps que permiten crear cuenta: eliminación dentro de la
  app y un enlace en la web para solicitar la eliminación.

## Contexto

La app funciona sin cuenta. La cuenta (Cognito, solo con Google; [ADR-0007](../../adr/0007-autenticacao-com-cognito.md)) solo sirve para enviar
levantamientos al servidor y para participar en organizaciones. Datos personales: nombre, correo
electrónico y el identificador de Cognito (`sub`), grabados en el inicio de sesión y en cada envío
(`dados_recebimento.usuario`). Los registros (logs) del servidor no guardan ninguno de estos datos
([registro de errores](registro-de-erros.md), F-LOG-001).

## F-CONTA-001 — Eliminar cuenta

1. En el menú de la cuenta (pie del menú lateral), debajo de "Cerrar sesión", la acción **Eliminar cuenta** (roja).
2. Confirmación con lo que sucede: la cuenta (correo electrónico) se elimina; los envíos siguen en el panel, sin
   nombre ni correo; los levantamientos del dispositivo no cambian; no se puede deshacer. Botones "Cancelar" y
   "Eliminar cuenta".
3. Confirmada, la app llama a `DELETE /conta` (autenticado). El servidor:
   1. rechaza con **409** y la lista `organizacoes` (`[{id, nome}]`) si la persona es la **única propietaria** de
      alguna organización (F-ORG-006): la app muestra los nombres y pide hacer propietaria a otra persona o
      eliminar la organización antes;
   2. saca a la persona de todas las organizaciones, revoca las invitaciones que creó (F-ORG-003) y
      quita su nombre de los avisos programados que creó (los avisos siguen valiendo);
   3. **anonimiza** los envíos de la persona: cambia `dados_recebimento.usuario` por
      `{ anonimizado: true, anonimizadoEm }` y mantiene los índices (dato de salud pública del municipio);
   4. borra las suscripciones de avisos de los dispositivos de la persona
      ([notificaciones](notificacoes.md), F-NOT-005);
   5. **borra** el usuario de Cognito (`AdminDeleteUser`, con el `cognito:username` del token).
   El id viene del token, nunca de la solicitud: cada persona solo elimina su propia cuenta. En ese orden, una falla
   en el medio puede repetirse sin dejar datos personales atrás.
4. Con éxito, la app limpia la sesión en este dispositivo y avisa "Cuenta eliminada". Con error, avisa y la
   cuenta sigue.

**Criterios de aceptación**

1. Un agente elimina su propia cuenta; después, sus envíos aparecen en el
   panel sin nombre ni correo, y el inicio de sesión con la misma cuenta de Google crea un usuario nuevo.
2. Cancelar la confirmación no llama al servidor.
3. La única propietaria de una organización recibe la lista de las organizaciones y la cuenta sigue; después de
   hacer propietaria a otra persona (o eliminar la organización), la eliminación funciona.

## F-CONTA-002 — Página de eliminación en la web

`https://liraa.maolabs.com.br/ajuda/excluir-conta` (artículo de la Ayuda, pt/es/en) explica el camino
dentro de la app, qué se borra y qué sigue. Quien no logra entrar lo solicita por correo a
**gleyton.dev@gmail.com**, con el correo de la cuenta; la solicitud se atiende en hasta **30 días** (manual: la
misma anonimización y la eliminación en Cognito). Ese es el enlace informado a Google Play.

## F-CONTA-003 — Versión visible en el menú

El pie del menú lateral muestra la versión del sitio, con o sin inicio de sesión, en texto pequeño debajo de la
cuenta: **Versión AAAA.MM.DD (commit)**, por ejemplo `Versão 2026.12.02 (a50d10a)`. La fecha y el commit
se graban en el build del deploy (Firebase Hosting). Por eso la versión cambia con cada publicación del
sitio, que es lo que llega a Android por la TWA ([ADR-0017](../../adr/0017-android-como-twa.md)). El
número del paquete en Play (`versionName`) no aparece aquí. En desarrollo aparece `Versão dev`.
Sirve para el soporte: quien reporta un problema dice qué versión ve.

## Seguridad de los datos (Google Play)

Recopilados, opcionales, cifrados en tránsito y no compartidos: nombre, correo electrónico, IDs de usuario
(Funcionalidad de la app; Administración de la cuenta) y "otro contenido generado por el usuario", los envíos
(Funcionalidad de la app). La app no tiene analytics, anuncios ni informes de fallas.
