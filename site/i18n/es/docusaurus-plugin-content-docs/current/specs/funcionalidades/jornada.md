# Funcionalidad: jornada del levantamiento (Fase 1)

- **Estado:** Implementada en `liraa-app` (2026-11-28), validada en pantalla de PC (1366 px) y de
  celular (375 px)
- **Base:** [decisiones de experiencia](../../ux/decisoes-de-experiencia.md);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md); [ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md).
- **Reglas de dominio usadas:** RN-TIPO-001, RN-TIPO-002, RN-CON-001 a RN-CON-003, RN-GER-003.

## Objetivo

El usuario siempre sabe en qué etapa está cada levantamiento, qué falta y cuál es el próximo paso.

## F-JOR-001 — Etapas

El levantamiento LIRAa tiene 6 etapas, en este orden (el LIA tiene 4: Registro, Consolidado,
Revisión y Entrega, sin plan de muestreo ni sorteo — [flujo del LIA](fluxo-lia.md) F-LIA-001):

| # | Etapa | Pantalla en la Fase 1 |
|---|---|---|
| 1 | Registro | `levantamentos/gerenciar/:id` (datos generales) |
| 2 | Plan de muestreo | `levantamentos/plano/:id` (desde la Fase 2) |
| 3 | Barrios y sorteo | `levantamentos/sorteio/:id` |
| 4 | Consolidado | `levantamentos/registrar/:id` |
| 5 | Revisión | `levantamentos/revisao/:id` (F-JOR-009) |
| 6 | Entrega | `levantamentos/entrega/:id`: archivo `.lira`/`.lia` y envío al servidor (F-JOR-009) |

En la Fase 1 algunas etapas comparten la misma pantalla; las Fases 2 y 3 separan las pantallas.

## F-JOR-002 — Situación de cada etapa

Cada etapa está en una de las situaciones: **No iniciada**, **En curso**, **Con pendientes** o
**Concluida**. Reglas, calculadas a partir de los datos guardados en el dispositivo:

| Etapa | Concluida cuando | En curso cuando | Con pendientes cuando |
|---|---|---|---|
| 1 Registro | municipio, período (inicio y fin) y total de inmuebles completados | alguno de ellos completado | — |
| 2 Plan de muestreo | hay al menos 1 estrato y todos tienen inmuebles > 0 y manzanas > 0 (digitados; los datos antiguos usan la suma de los barrios) | hay estratos, pero alguno incompleto | — |
| 3 Barrios y sorteo | todo estrato tiene barrios y sorteo válido (F-SOR-002) | algún estrato tiene barrios | algún sorteo está desactualizado |
| 4 Consolidado | todo estrato tiene datos de campo sin crítica (RN-CON) | algún estrato tiene datos de campo | algún estrato con datos tiene crítica |
| 5 Revisión | el usuario abrió la revisión con los índices a la vista y los datos no cambiaron desde entonces (F-JOR-009); o la entrega ya está concluida con los datos actuales | los datos cambiaron después de la revisión | — |
| 6 Entrega | el archivo `.lira`/`.lia` se descargó con los datos actuales, o el levantamiento se envió con éxito (fecha de envío registrada) ([archivos](arquivos-svs.md) F-ARQ-004) | el archivo descargado quedó desactualizado | — |

Una etapa solo puede quedar concluida si las anteriores están concluidas; si no lo están, muestra
su propia situación, pero no "Concluida".

El envío solo concluye la Entrega si se hizo con el tipo actual (LIRAa o LIA); los envíos anteriores
a esta regla, sin el tipo guardado, siguen valiendo ([flujo del LIA](fluxo-lia.md) F-LIA-004). En el
LIA, el consolidado es uno solo, del municipio (F-LIA-001).

## F-JOR-003 — Próximo paso

El **próximo paso** es la primera etapa, en orden, que no está concluida. El texto del botón indica
la etapa y, en el consolidado del LIRAa, el estrato: "Continuar: consolidado del estrato 2 de 4". Un levantamiento con todas
las etapas concluidas muestra "Enviado el dd/mm/aaaa".

## F-JOR-004 — Pantalla inicial

- Bloque **"Continúe donde lo dejó"** con el levantamiento modificado más recientemente que no fue
  enviado, su próximo paso y un botón que lleva hasta él.
- Tarjeta por levantamiento: **municipio – UF** destacado, período, tipo (LIRAa o LIA), barra de
  progreso de las etapas del tipo, 6 en el LIRAa y 4 en el LIA (cada segmento accesible por texto), situación y botón de próximo paso.
- **Estado vacío (primer uso):** bloque "Empiece aquí" con las 6 etapas en orden, cada una con su
  nombre, lo que se hace en ella y "Más información" que lleva al artículo de la [Ayuda](ajuda.md)
  (`liraa-e-lia`, `estratos`, `sorteio`, `consolidado`, `indices`, `entrega`); nota de que el LIA no
  tiene estratos ni sorteo (4 etapas) y el botón "Nuevo levantamiento" (el del título desaparece,
  para que no haya dos).
- Indicación permanente de que los datos quedan **guardados en este dispositivo**.

## F-JOR-005 — Stepper en las pantallas del levantamiento

Las pantallas del levantamiento muestran las etapas del tipo (6 en el LIRAa, 4 en el LIA) con número,
nombre y situación, destacando la actual. La etapa actual se identifica por el nombre, porque el
número cambia con el tipo. Cada etapa con pantalla lleva hasta ella. En pantalla ancha (≥ 900 px) el stepper es una columna lateral; en pantalla
estrecha, una franja horizontal desplazable en la parte superior.

## F-JOR-006 — Registro con búsqueda de municipio

- Un único campo busca el municipio por **nombre** (sin distinguir tildes ni mayúsculas) o por
  **código IBGE**, mostrando hasta 8 resultados con nombre, UF y código. Elegir un resultado completa
  UF, nombre y código.
- Al indicar el total de inmuebles, la app muestra al instante el tipo de levantamiento (RN-TIPO-001)
  y, en el LIA, el porcentaje y los inmuebles programados (RN-TIPO-002).
- En el LIA, la app dice qué ocurre después ("330 inmuebles programados, distribuidos por toda el
  área urbana… No hay estratos ni sorteo.") y avisa cuando hay datos del otro tipo guardados
  ([flujo del LIA](fluxo-lia.md) F-LIA-002).

## F-JOR-007 — Fecha de envío

Al enviar con éxito, la app graba en el levantamiento local la fecha y hora del envío y el tipo con
que envió (`enviadoComoTipo`), usados por F-JOR-002 y F-JOR-003. Al descargar el archivo para la vigilancia, graba también la fecha y las líneas del
archivo (`arquivoSVS`), para saber si quedó desactualizado ([archivos](arquivos-svs.md) F-ARQ-004).

## F-JOR-008 — Barra de navegación del Wizard

Sigue el componente [Wizard del Padrão Digital](https://www.gov.br/ds/components/wizard):

- El encabezado de las pantallas de la jornada tiene solo el menú, el título y "Guardado en este
  dispositivo"; **no** tiene Cancelar ni Guardar.
- Al final de cada pantalla, una barra con **Salir** (terciario; "Cancelar" en el registro, con aviso
  de pérdida), **Volver** (secundario; no aparece en el registro, que es la primera etapa) y
  **Siguiente** (primario, con el nombre de la próxima etapa: "Siguiente: revisión", "Siguiente:
  entrega"; en la Entrega, última etapa, "Finalizar", que vuelve a la lista).
- En el celular la barra queda fija en la base de la pantalla.
- Como los datos se guardan en el dispositivo con cada cambio, Salir y Volver no pierden trabajo;
  solo el registro de un levantamiento nuevo, todavía no guardado, pide confirmación.

## F-JOR-009 — Pantallas de Revisión y de Entrega

La revisión y la entrega dejan de ser un modal y pasan a ser etapas del Wizard, cada una con su
pantalla (decisión del usuario el 2026-11-30: el modal hacía que la Revisión apareciera concluida sin
que el usuario hubiera revisado nada).

**Revisión** (`levantamentos/revisao/:id`):

- Muestra el resumen del levantamiento (`ResumoIndicesComponent`): IIP e IB de las dos especies, ITR
  y, en el LIRAa, los estratos por riesgo; en el LIA, la muestra, la pérdida y el riesgo del municipio
  ([flujo del LIA](fluxo-lia.md) F-LIA-004).
- Barra: Salir, Volver (consolidado) y **"Siguiente: entrega"**, deshabilitado con el motivo mientras
  el registro o el consolidado no estén concluidos.
- **Abrir la pantalla** con los índices a la vista graba `revisao: { revisadoEm, linhas }` en el
  levantamiento, con las líneas que el archivo tendría ahora (las mismas de F-ARQ-004); **Avanzar**
  abre la Entrega. Actualización (2026-12-12): antes solo Avanzar grababa, y quien iba a la Entrega por
  el panel de etapas encontraba el archivo bloqueado sin saber por qué (P4 de la
  evaluación heurística de 2026-12). La Revisión queda concluida
  mientras esas líneas sean iguales a las actuales; si los datos cambian, vuelve a "En curso" con el
  detalle "Los datos cambiaron: revise de nuevo".
- Los levantamientos entregados antes de esta regla (archivo actual o envío válido, sin `revisao`)
  cuentan la Revisión como concluida.

**Entrega** (`levantamentos/entrega/:id`):

- Lo que estaba en el modal: la sección "Archivo para la vigilancia" ([archivos](arquivos-svs.md)
  F-ARQ-004) y el envío al servidor (opcional, pide inicio de sesión).
- Situación de la entrega arriba: el detalle de la etapa (ej.: "Archivo generado el 28/11/2026").
- Disponible con la Revisión concluida; si no, los botones quedan deshabilitados con "Abra la revisión y
  verifique los índices antes de entregar." y un enlace a la Revisión.
- Barra: Salir, Volver (revisión) y **"Finalizar"**, que vuelve a la lista de levantamientos.

El modal de resumen sigue solo para "Ver índices del estrato", en el consolidado del LIRAa.

**Criterios de aceptación:**

1. Consolidado concluido y revisión no hecha: la Revisión está "No iniciada" y el próximo paso es
   "Continuar: revisión".
2. Avanzar por la revisión concluye la Revisión y abre la Entrega; cambiar un número del consolidado
   después vuelve la Revisión a "En curso".
3. En la Entrega, descargar el archivo concluye la Entrega (F-ARQ-004).

## F-JOR-010 — Papelera

Los levantamientos quedan solo en el dispositivo, y borrar uno por error no tiene vuelta atrás. Por
eso eliminar se hace en dos pasos (decisión del usuario el 2026-12-05): el levantamiento va a la
**Papelera** y solo sale del dispositivo cuando alguien lo elimina desde allí.

- **Mover a la papelera:** botón con ícono de papelera en la tarjeta del levantamiento, en la pantalla
  inicial, con etiqueta accesible "Mover {municipio} a la papelera". No pide confirmación, porque se
  puede revertir: aparece el aviso "{municipio} se movió a la papelera." con el botón **"Deshacer"**.
- El levantamiento en la papelera guarda la fecha en que se movió (`lixeiraEm`) y desaparece de la
  lista, de la búsqueda y del bloque "Continúe donde lo dejó". Sigue en la copia de seguridad
  ([F-BKP](copia-de-seguranca.md)).
- **Enlace "Papelera (N)"** al final de la pantalla inicial, solo cuando haya algo en la papelera.
  Aparece también en el estado vacío, cuando todos los levantamientos están en la papelera.
- **Pantalla de la Papelera** (`levantamentos/lixeira`): cada levantamiento con municipio, período,
  tipo y "En la papelera desde {fecha}", y dos botones:
  - **"Restaurar"** (secundario): el levantamiento vuelve a la lista como estaba;
  - **"Eliminar definitivamente"** (terciario, rojo): pide confirmación en una alerta "Eliminar
    definitivamente", que avisa que el levantamiento sale del dispositivo y no se puede recuperar, y
    que lo que ya se envió al servidor sigue allí. Botones "Cancelar" y "Eliminar".
- Papelera vacía: "La papelera está vacía." y un enlace de vuelta a los levantamientos.
- La papelera no se vacía sola.

**Criterios de aceptación:**

1. Mover a la papelera saca el levantamiento de la lista y muestra "Papelera (1)"; "Deshacer" lo trae
   de vuelta.
2. Restaurar devuelve el levantamiento a la lista con los datos y las etapas como estaban.
3. Eliminar definitivamente, tras confirmar, borra el levantamiento del dispositivo; cancelar no
   cambia nada.

## Fuera del alcance de la Fase 1

Separar las pantallas por etapa, revisión propia, generación del `.lira`/`.lia`, flujo del LIA sin
estratos, ciclo del levantamiento. Los archivos ([archivos para la vigilancia](arquivos-svs.md)) y el
LIA ([flujo del LIA](fluxo-lia.md)) ya se implementaron después de la Fase 1.
