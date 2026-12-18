# Funcionalidad: copia de seguridad de los levantamientos

- **Estado:** Aprobada e implementada en `liraa-app` el 2026-12-03. El 2026-12-18 el
  bloque salió de la pantalla inicial: allí pedía una copia todo el tiempo, en tono de alerta, y
  transmitía inseguridad sobre la app.
- **Base:** [jornada](jornada.md) (F-JOR-004, pantalla inicial); [ayuda](ajuda.md) (artículo `dados`);
  [ADR-0003](../../adr/0003-app-ionic-angular-offline-first.md) (offline-first).

## Contexto

Los levantamientos quedan solo en el dispositivo (IndexedDB del navegador o de la app Android)
hasta que se entregan o se envían. Borrar los datos del navegador, cambiar de dispositivo o usar
otra dirección de la app hace desaparecer el trabajo. La copia de seguridad es un **archivo** que el
propio usuario descarga y guarda: funciona sin internet y sin inicio de sesión, y nada sale del
dispositivo sin una acción suya. Una copia en la nube (borrador en el servidor) quedó fuera, porque
exige backend, conflictos entre dispositivos y cuidado con los datos personales.

## F-BKP-001 — Descargar copia

1. La pantalla inicial, con algún levantamiento, muestra al final el enlace **"Copia de seguridad"**,
   al lado del enlace de la Papelera, sin situación ni alerta. Abre la pantalla
   `levantamentos/copia-de-seguranca`, con la situación de la copia (F-BKP-002) y los botones de
   descargar y restaurar.
2. "Descargar copia de seguridad" descarga un archivo `liraa-copia-AAAA-MM-DD.json` con **todos**
   los levantamientos del dispositivo, sin el filtro de búsqueda.
3. Formato: JSON con `app: "liraa"`, `tipo: "copia-de-seguranca"`, `versao: 1`, `geradoEm` (ISO) y
   `levantamentos` (los objetos tal como están guardados).
4. La app guarda en el dispositivo la fecha de la última copia.

## F-BKP-002 — Situación de la copia

La pantalla de la copia indica la situación en texto común, **sin color de alerta**. Informa; no
exige:

| Situación | Cuándo | Texto |
|---|---|---|
| Nunca | no hay copia registrada | los levantamientos quedan guardados en este dispositivo; todavía no hay copia |
| Desactualizada | algún levantamiento cambió después de la última copia | fecha de la copia y que hay cambios posteriores |
| Al día | ningún levantamiento cambió después de la copia | ✓, con la fecha de la copia |

## F-BKP-003 — Restaurar copia

1. "Restaurar copia" abre la selección de archivo. También aparece en "Empiece aquí" (dispositivo
   nuevo).
2. Un archivo de más de **20 MB**: aviso "Archivo demasiado grande", y el archivo ni se lee. No cambia
   nada.
3. Un archivo que no es una copia del LIRAa (JSON inválido, otro `app`/`tipo`, sin lista) o en el que
   ningún levantamiento pasa la verificación del punto 4: aviso "Archivo no reconocido", no cambia
   nada.
4. Cada levantamiento de la copia se verifica: el `id` en el formato que genera la app (UUID) y el
   `atualizadoEm`, cuando existe, en una fecha ISO válida, como máximo 1 día por delante del reloj del
   dispositivo. Un levantamiento de una versión antigua, sin `atualizadoEm`, entra. El que no pasa
   queda fuera.
5. Antes de grabar, la app pregunta, indicando cuántos levantamientos son nuevos, cuántos se
   actualizarán y cuántos quedan como están; y, si alguno quedó fuera por el punto 4, cuántos.
6. Regla de mezcla, por `id`: el levantamiento que no existe en el dispositivo entra; el que existe
   se reemplaza por la versión de la copia **solo si es más reciente** (`atualizadoEm`); si no, queda
   el del dispositivo. **No se borra nada.**
7. Después de restaurar, la lista se recarga y el bloque indica cuántos entraron y cuántos se
   actualizaron.

## F-BKP-004 — Almacenamiento persistente

Al abrir, la app pide al navegador almacenamiento persistente (`navigator.storage.persist()`), para
que no borre los datos por su cuenta cuando falte espacio. Si lo rechaza o no lo admite, no cambia
nada.

## F-BKP-005 — Sugerencia en los hitos

1. La app sugiere la copia en dos momentos, cuando hay trabajo que cuesta rehacer:
   - **sorteo:** todos los estratos sorteados, después de que sale el aviso del sorteo;
   - **consolidado:** consolidado concluido, al abrir la Revisión.
2. Es un aviso en la parte superior, por 15 segundos, con "Ahora no" y "Descargar copia". No bloquea
   la pantalla.
3. **Una vez por hito de cada levantamiento**, sea cual sea la respuesta. El dispositivo guarda los
   hitos ya sugeridos; si no puede guardarlos, no sugiere.
4. Un levantamiento ya entregado no recibe sugerencia.
5. "Descargar copia" hace lo mismo que la F-BKP-001 y confirma con "Copia descargada. Guarde el
   archivo fuera de este dispositivo."

## Criterios de aceptación

1. Descargar la copia y restaurarla en otro navegador trae los mismos levantamientos.
2. Restaurar una copia más antigua no deshace lo que se hizo después en el dispositivo.
3. Un `.json` cualquiera no altera los levantamientos.
4. Después de cambiar un levantamiento, la pantalla de la copia dice que hay cambios posteriores.
5. Un archivo de más de 20 MB, o una copia sin ningún levantamiento válido, no cambia los
   levantamientos; los levantamientos fuera del formato se cuentan en la confirmación y no se graban.
6. La pantalla inicial muestra solo el enlace, sin color de alerta, haya o no una copia.
7. Concluir el sorteo sugiere la copia una vez; rehacer el sorteo no la sugiere de nuevo.
