# Funcionalidad: pantallas preparadas para el volumen real de datos (Fase 3)

- **Estado:** Implementada en las etapas 2 y 3 (`liraa-app`, 2026-11-28). Aprobada después de la revisión EGM.
- **Base:** prueba con 44 estratos (2026-11-28); [decisiones de experiencia, volumen real](../../ux/decisoes-de-experiencia.md#volume-real-de-dados);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md) (PC primero);
  [ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md) (Padrão Digital de Governo).
- **Cambia:** [plan y sorteo](plano-e-sorteio.md) F-PLA-001 y F-SOR-001 (reemplaza las pestañas y la
  lista única por lista y detalle). Mantiene la barra de navegación del [recorrido](jornada.md) F-JOR-008.
- **Reglas de dominio:** RN-AMO-008 (composición de los estratos) y RN-SOR-005 (verificación), en
  [reglas de negocio](../dominio/regras-negocio.md).
- **Alcance:** etapas 2 (plan de muestreo) y 3 (barrios y sorteo) del recorrido del levantamiento.

## Contexto

El LIRAa es un levantamiento por muestreo del *Aedes aegypti* hecho por el municipio. El coordinador
municipal divide el municipio en **estratos** (grupos de 8.100 a 12.000 inmuebles, RN-AMO-008), lista
los **barrios** de cada estrato con sus **manzanas** y la app **sortea** las manzanas que los agentes
van a visitar. En la app, esto se hace en un recorrido de seis etapas, mostrado en un asistente paso
a paso (el *Wizard* del Padrão Digital de Governo): un **panel de etapas** arriba, el contenido y la
**barra de navegación** al final ([recorrido](jornada.md)). Esta spec trata de las etapas 2 y 3,
donde se trabaja estrato por estrato. Quien la usa es el coordinador, en el navegador del PC,
digitando a partir de planillas y boletines.

## Problema

Las etapas 2 y 3 se diseñaron y probaron con 1 a 5 estratos. El 2026-11-28, en una prueba con 44
estratos en el PC (ventana de 1366 × 850 px, menú lateral abierto):

- **Plan de muestreo:** la página tiene cerca de 3.200 px de alto; solo la lista de estratos ocupa
  2.700 px. El detalle del estrato queda arriba mientras el ítem elegido está al final de la lista.
  "Agregar estrato", los totales del municipio y la barra de navegación solo aparecen después de
  desplazar toda la lista.
- **Barrios y sorteo:** las 44 pestañas de estrato necesitan 5.268 px en una franja de 868 px.

Por la RN-AMO-008, estimamos que un municipio grande tenga **cientos** de estratos (estimación; ver
pendiente en F-VOL-001).

## Objetivo

En las etapas 2 y 3, con hasta 500 estratos, el coordinador encuentra cualquier estrato en pocos
segundos, siempre ve las acciones y los totales, y pasa de un estrato al siguiente sin quitar las
manos del teclado.

## Alternativas consideradas

- **Mantener las pestañas y agregar búsqueda:** las pestañas siguen exigiendo desplazamiento
  horizontal y no muestran la situación de cada estrato. Descartada.
- **Selector con búsqueda también en el PC:** oculta la visión general (qué estratos faltan). Queda
  solo para pantallas angostas (F-VOL-003). El [volumen real en las decisiones de experiencia](../../ux/decisoes-de-experiencia.md#volume-real-de-dados)
  ya señalaba la lista lateral como preferida.
- **Lista paginada (bloques de 50):** crea una navegación más sin ventaja sobre una lista con
  desplazamiento propio y búsqueda. Descartada.
- **Tabla editable en la etapa 2** (inmuebles y manzanas de todos los estratos en una grilla): es la
  más rápida para digitar cientos de estratos, pero reemplaza una pantalla ya implementada
  (F-PLA-001) y pierde el resumen calculado y las alertas por estrato. Queda como idea para la spec
  de [importación](importacao.md) (ver "Fuera del alcance").

**Elección:** lista y detalle lado a lado, con búsqueda y filtros. Primero resolvemos encontrar y
navegar; digitar y sortear en lote viene en una spec siguiente, que reutiliza esta lista.

## F-VOL-001 — Volúmenes de referencia

| Registro | Caso común | Volumen de proyecto |
|---|---|---|
| Estratos por levantamiento | 1 a 10 | **500** |
| Barrios en un estrato | 1 a 10 | **60** |
| Manzanas sorteadas en un estrato | 10 a 100 | **300** |

- Los criterios de aceptación usan **500 estratos de 5 barrios** para las listas y **un estrato
  pesado (60 barrios, 300 manzanas sorteadas)** para el detalle.
- La app no impone límite: por encima de esos volúmenes sigue funcionando, sin garantía de tiempo.

**Pendiente de confirmación:** el mayor número real de estratos y de barrios por estrato. Fuente
probable: archivos `.lira` (exportación del programa oficial) de capitales o los coordinadores
entrevistados ([lo que aún no se validó](../../ux/decisoes-de-experiencia.md#o-que-ainda-não-foi-validado-com-usuários)).
Si los números reales superan esos volúmenes, esta spec se revisa.

## F-VOL-002 — Situación de cada estrato

Cada estrato tiene **una única situación** en cada etapa. Aparece en el ítem de la lista, define los
filtros (F-VOL-004) y los conteos. Cuando vale más de una condición, gana la primera de la tabla.

**Etapa 2 (plan de muestreo):**

| Orden | Situación | Condición |
|---|---|---|
| 1 | Faltan datos | inmuebles o manzanas del estrato no informados (cero o vacío) |
| 2 | Con alerta | inmuebles fuera de la composición recomendada (RN-AMO-008) |
| 3 | Listo | ninguna de las anteriores |

**Etapa 3 (barrios y sorteo):**

| Orden | Situación | Condición |
|---|---|---|
| 1 | Plan incompleto | "Faltan datos" de la etapa 2 |
| 2 | Sin barrios | ningún barrio con manzanas |
| 3 | Barrios no coinciden | suma de las manzanas de los barrios distinta del total del estrato (RN-SOR-005) |
| 4 | Sorteo desactualizado | sorteado, pero los inmuebles, manzanas o barrios cambiaron después (F-SOR-002) |
| 5 | No sorteado | todavía sin sorteo |
| 6 | Sorteado | ninguna de las anteriores |

- El ítem de la lista muestra el número del estrato y una línea con la situación. En la etapa 2,
  cuando está "Listo", la línea muestra los números ("9.000 inmuebles · 429 programados"); en la
  etapa 3, cuando está "Sorteado", muestra "N manzanas sorteadas".
- El detalle del estrato sigue mostrando **todas** las alertas, no solo la que define la situación.
- La etapa 2 no considera la suma de los barrios: se verifica en la etapa 3.

**Criterios de aceptación:**

1. Un estrato sin inmuebles aparece como "Faltan datos" en la etapa 2 y "Plan incompleto" en la
   etapa 3, aunque 0 inmuebles esté fuera de la composición recomendada.
2. Un estrato sorteado cuyos barrios cambiaron y cuya suma no coincide aparece como "Barrios no
   coinciden".
3. En cada etapa, la suma de los conteos de todas las situaciones es igual al total de estratos.

## F-VOL-003 — Lista y detalle

### En el PC (ventana con 900 px o más de ancho)

- Franja de **totales** arriba del contenido, encima de la lista y del detalle:
  - etapa 2: estratos, inmuebles programados, manzanas de la muestra;
  - etapa 3: estratos sorteados (X de N) y manzanas sorteadas.
- Debajo, dos columnas, **cada una con desplazamiento propio**: a la izquierda la lista de estratos;
  a la derecha el estrato elegido.
- La altura del bloque del Wizard queda limitada al área visible de la ventana, de modo que el panel
  de etapas, la franja de totales, el inicio de la lista, el encabezado del detalle y la barra de
  navegación quedan siempre a la vista. Lo que no cabe se desplaza dentro de su columna.
- Arriba de la columna de la lista: búsqueda y filtros (F-VOL-004) y, **solo en la etapa 2**,
  "Agregar estrato".
- En el encabezado del detalle: "Estrato 12 de 44" (número del estrato y total de estratos) y los
  botones **‹ Anterior** y **Siguiente ›**, en formato de paginación (flechas a la izquierda y a la
  derecha; flechas hacia arriba y hacia abajo se leerían como "mover"). En la etapa 2,
  **"Eliminar estrato N"** queda al final de la tarjeta del estrato, lejos de la navegación.
- El ancho de 900 px es el de la ventana del navegador. Con el menú lateral fijo abierto, el área del
  contenido es menor; el diseño en dos columnas se mantiene.

### Por debajo de 900 px

- Arriba del contenido, un **selector de estrato** muestra el estrato elegido y su situación, con los
  botones anterior y siguiente al lado.
- Tocar o hacer clic en el selector abre la lista en pantalla completa, con búsqueda, filtros y
  (etapa 2) "Agregar estrato". La lista se cierra con el botón cerrar, con la tecla Esc o con el
  botón atrás del sistema; al elegir un estrato se cierra sola. El foco vuelve al selector.

**Criterios de aceptación** (500 estratos de 5 barrios; ventana maximizada en una pantalla de
1366 × 768 px, área visible de cerca de 1366 × 650 px; menú lateral fijo abierto):

1. Etapa 2, sin desplazar la página: panel de etapas, franja de totales, búsqueda, filtro, "Agregar
   estrato", al menos 2 ítems de la lista (5 a partir de 768 px de área visible), el encabezado del
   detalle, los dos campos del estrato, el resumen calculado y la barra de navegación.
2. Etapa 3 con el estrato pesado, sin desplazar la página: panel de etapas, franja de totales,
   búsqueda, filtro, al menos 2 ítems de la lista (5 a partir de 768 px), el encabezado del detalle,
   el inicio de la tabla de barrios y la barra de navegación. El resto del detalle se desplaza dentro
   de la columna.

Nota de la medición (fase 3, 2026-11-28): con 650 px de alto visible, las partes fijas ocupan casi
todo. Para que quepa, en las etapas 2 y 3 del PC la descripción debajo del título se quita, el título
y los totales quedan en la misma línea, la barra queda más baja y, en ventanas de hasta 800 px de
alto, el panel de etapas queda compacto. El criterio original de 5 ítems solo se alcanza con 768 px
de área visible.
3. Elegir el estrato 480 en la lista no mueve la lista ni la página.
4. En 375 × 812 px, el selector y el encabezado del detalle aparecen sin desplazar.

## F-VOL-004 — Búsqueda y filtros

Aparecen cuando el levantamiento tiene **más de 10 estratos**. Con 10 o menos, la lista es simple,
también en la pantalla completa del celular.

- **Búsqueda:**
  - por el número del estrato: muestra los estratos cuyo número contiene lo digitado, con el número
    exacto primero y los demás en orden creciente;
  - en la etapa 3, también por el nombre del barrio, sin distinguir acentos ni mayúsculas ("sao"
    encuentra "São Jorge"). El ítem muestra el barrio encontrado. Los resultados por número vienen
    antes que los por barrio.
- **Filtro:** un campo de selección "Situación" con "Todos" y una opción por situación de la
  F-VOL-002, cada una con el conteo ("Faltan datos (50)"). Solo una situación a la vez. Búsqueda y
  filtro se combinan. (Un campo de selección ocupa una línea; botones por situación ocuparían hasta
  cuatro.)
- Sin resultados: "No se encontró ningún estrato." y el botón "Borrar búsqueda y filtros".
- Búsqueda y filtro valen mientras la pantalla esté abierta; no se guardan.

**Criterios de aceptación** (500 estratos):

1. Digitar "123" deja en la lista solo el estrato 123.
2. Digitar "12" muestra el 12 primero y después 112, 120 a 129, 212, 312 y 412.
3. En la etapa 3, digitar "sao" muestra los estratos con barrio "São ..." y el nombre del barrio en
   el ítem.
4. Con 11 estratos aparecen búsqueda y filtros; con 10, no.

## F-VOL-005 — Navegación entre estratos

- La selección se guarda por el **número del estrato**, no por la posición en la lista.
- **Anterior** y **siguiente** recorren la **lista visible** (ya con búsqueda y filtro). En el primer
  y en el último ítem visible, el botón correspondiente queda deshabilitado; no se vuelve al inicio.
- **Alt + ↑** y **Alt + ↓** hacen lo mismo, **incluso con el foco en un campo** del estrato. Antes de
  cambiar, se guarda el valor que se está digitando. Después de cambiar, el foco va al primer campo
  del nuevo estrato.
- Si la búsqueda o el filtro ocultan el estrato elegido, este sigue en el detalle, la lista no se
  desplaza y "siguiente" lleva al primer ítem visible con número mayor (anterior, al último con número
  menor).
- Al **agregar** un estrato (etapa 2), búsqueda y filtro se limpian, se elige el nuevo estrato, la
  lista se desplaza hasta él y el foco va al primer campo.
- Al **eliminar** el estrato elegido, pasa a elegirse el del mismo número (el siguiente, que fue
  renumerado) o, si era el último, el nuevo último.

**Criterios de aceptación:**

1. Alt + ↓ en el estrato 44, con el foco en el campo de inmuebles y un valor digitado, guarda el
   valor, lleva al 45, desplaza la lista hasta él y pone el foco en el campo de inmuebles del 45.
2. Con el filtro "No sorteado" activo, "siguiente" salta los estratos sorteados.
3. Agregar un estrato con el filtro "Listo" activo limpia el filtro y muestra el nuevo estrato elegido.

## F-VOL-006 — Rendimiento

Medido en Chrome con la pestaña Performance de DevTools, CPU con reducción de 4× (simula un PC
modesto), 500 estratos de 5 barrios:

1. Abrir la etapa 2 o 3: hasta **1 s** entre el clic en la etapa y que la lista aparezca y acepte clics.
2. Digitar en un campo del estrato: cada tecla procesada en hasta **100 ms**.
3. Cambiar de estrato: hasta **200 ms** entre el clic (o atajo) y el nuevo detalle en pantalla.
4. Durante la digitación, ninguna tarea de más de 100 ms causada por el guardado.

**Medición (fase 6, 2026-11-28).** Hecha en el navegador de la app, en modo de desarrollo (más lento
que el build de producción), con 500 estratos de 5 barrios y área visible de 1366 × 650 px. El
navegador usado no permite reducir la CPU; la columna "con 4×" es la estimación multiplicando por 4.

| Criterio | Medido | Con 4× (estimación) | Límite |
|---|---|---|---|
| 1. Abrir la etapa 2 / etapa 3 | 82 ms / 73 ms | cerca de 330 ms | 1 s |
| 2. Procesar una tecla | 3 ms de procesamiento, 48 ms hasta que la pantalla se actualiza | cerca de 190 ms hasta la pantalla, en el peor caso | 100 ms |
| 3. Cambiar de estrato | 8 ms | cerca de 32 ms | 200 ms |
| 4. Guardar (recalcular 500 estratos y volver a grabar) | 10 ms, ninguna tarea de más de 50 ms | cerca de 40 ms | 100 ms |

Ninguna de las correcciones previstas en la fase 6 fue necesaria; no se adoptó el desplazamiento
virtual. El criterio 2 es el único que, multiplicado por 4, puede superar el límite: el tiempo es casi
todo de dibujo de la pantalla, no de cálculo. Falta confirmarlo en Chrome con la CPU reducida en
DevTools.

## Riesgos y límites

- **Volúmenes reales desconocidos** (F-VOL-001): si son mayores, revisar la spec.
- **Costo de guardar:** hoy cada guardado recalcula y graba el levantamiento entero. Con 500
  estratos midió 10 ms (fase 6); sin mitigación.
- **Atajos:** Alt + ↑/↓ puede chocar con atajos del navegador, del sistema o de lectores de pantalla.
  Probar con NVDA en Chrome y en Edge; si choca, cambiar el atajo antes de entregar.
- **Renumeración al eliminar** (ya existe hoy): eliminar el estrato 3 renumera todos los siguientes,
  incluso los ya sorteados cuyas listas se entregaron a los agentes. Con cientos de estratos el efecto
  crece. No se resuelve aquí; queda registrado para una spec propia.

## Fuera del alcance de esta versión

- Consolidado (etapa 4) y revisión (etapa 5): próxima versión de esta spec, con los mismos patrones.
- **Pegar lista de estratos** desde una planilla: spec de [importación](importacao.md). **Tabla
  editable** y **sortear todos los estratos pendientes**: spec propia, que usa la lista de esta.
- Guardar el estrato elegido entre etapas o al recargar la página (por ejemplo, en la URL).
- Límite o aviso de cantidad de estratos.
- Cambiar la renumeración al eliminar estratos o cualquier regla RN-*.
- Lista de levantamientos de la pantalla inicial y área administrativa adaptadas al volumen.

## Plan de implementación (concluido el 2026-11-28)

Repositorio `liraa-app`. La biblioteca de cálculo (`liraa-calculadora-typescript`) no cambia: solo se
usa la función que ya exporta, `alertasComposicaoEstrato`.

### Archivos

| Archivo | Acción |
|---|---|
| `src/app/core/texto.ts` | Crear: `normalizarTexto` (sin acentos, minúsculas), extraída de `gerenciar.page.ts` |
| `src/app/levantamento/gerenciar.page.ts` | Cambiar: usar `normalizarTexto` |
| `src/app/levantamento/estratos.ts` | Cambiar: funciones de situación, búsqueda y navegación (fase 1) |
| `src/app/levantamento/jornada.ts` | Cambiar: usar `estratoCompleto` y `temBairros` de `estratos.ts` |
| `src/app/levantamento/lista-estratos.component.ts`, `.html`, `.scss` | Crear: componente de la lista |
| `src/app/levantamento/levantamento.module.ts` | Cambiar: declarar el componente |
| `src/app/levantamento/_jornada-telas.scss` | Cambiar: mover `.lista` e `.item-estrato` al componente |
| `src/app/levantamento/plano.page.ts`, `.html`, `.scss` | Cambiar: lista y detalle, totales arriba, navegación |
| `src/app/levantamento/sorteio.page.ts`, `.html`, `.scss` | Cambiar: ídem; quitar `ion-segment` y `rotuloAba()` |
| `src/global.scss` | Cambiar: modificador `.layout-jornada.lista-detalhe` y modal en pantalla completa |
| `src/app/core/levantamento.objectmother.ts` | Cambiar: `gerarLevantamentoVolume` |
| `src/app/app.component.ts` | Cambiar: exponer el generador solo en desarrollo |
| `src/app/levantamento/estratos.spec.ts`, `jornada.spec.ts`, `sorteio.page.spec.ts` | Cambiar: casos nuevos |
| `src/app/levantamento/lista-estratos.component.spec.ts`, `plano.page.spec.ts` | Crear |
| `package.json` | Solo si la fase 6 adopta desplazamiento virtual: `@angular/cdk@^17` |

### Funciones puras en `estratos.ts`

- `estratoCompleto(e)`: inmuebles > 0 y manzanas > 0 (las informadas o, en levantamientos antiguos,
  la suma de los barrios). Reemplaza `completo()` de `plano.page.ts` y la función local de `jornada.ts`.
- `temBairros(e)`: algún barrio con manzanas > 0. Reemplaza la de `jornada.ts`.
- `situacaoPlano(e)`: `'falta-informar' | 'com-alerta' | 'pronto'`. "Con alerta" usa
  `alertasComposicaoEstrato(imóveis)` de la calculadora, **no** `conferencia().alertas` (que incluye
  la suma de los barrios y marcaría casi todos los estratos en la etapa 2).
- `situacaoBairros(e)`: las seis situaciones de la etapa 3, en el orden de la F-VOL-002. "Barrios no
  coinciden" compara `somaQuarteiroesBairros` con `quarteiroesEstrato` de `conferencia(e)`.
- `filtrarEstratos(itens, busca, filtro, buscarBairros)`: devuelve los números visibles en el orden
  de la F-VOL-004, usando `normalizarTexto`.
- `vizinho(visiveis, atual, direcao)`: número del estrato anterior o siguiente según la regla de la
  F-VOL-005.

### Componente `app-lista-estratos`

- Entradas: `itens` (lista de `{ numero, situacao, rotuloSituacao, linha, bairros? }`, calculada por
  la pantalla), `selecionado` (número), `filtros` (`{ codigo, rotulo }[]` de la etapa),
  `buscarBairros` (etapa 3), `podeAdicionar` (etapa 2).
- Salidas: `selecionar(numero)`, `adicionar()`, `visiveisMudou(numeros[])`.
- Guarda la búsqueda y el filtro, muestra los conteos, se desplaza hasta el elegido (`scrollIntoView`
  con `block: 'nearest'`) y maneja Alt + ↑/↓ (`HostListener` en el documento, con `preventDefault`),
  pidiendo antes a la pantalla que guarde el valor pendiente (salida `antesDeTrocar`).
- `*ngFor` con `trackBy` por el número.
- Los estilos de la lista salen de `_jornada-telas.scss` y van al `.scss` del componente.

### Pantallas

- **Cálculo una vez por cambio:** cada pantalla arma `itens` y los totales cuando el levantamiento
  llega del store y, al digitar, recalcula solo el estrato editado. Las plantillas dejan de llamar a
  `programados`, `totais`, `resumo`, `alertas` y `situacao` en cada ciclo de detección de cambios.
- **Valor pendiente:** la pantalla marca el estrato como pendiente en el `ionInput` y guarda en el
  `ionChange` o antes de cambiar de estrato.
- **Selección** por el número; al recibir el levantamiento del store, si el número ya no existe,
  aplica la regla de eliminación de la F-VOL-005 (hoy la etapa 2 ajusta al último y la etapa 3 vuelve
  al primero).
- **Foco:** después de agregar o cambiar, espera a que el levantamiento vuelva del store y llama a
  `setFocus()` en el primer `ion-input`.

### Diseño

- `global.scss`: modificador `.layout-jornada.lista-detalhe` (solo en las etapas 2 y 3; las otras
  pantallas no cambian), a partir de 900 px:
  `height: calc(100dvh - 56px - 48px)` (encabezado y márgenes), columna flexible; las dos columnas con
  `min-height: 0` y `overflow-y: auto`. Por debajo de 900 px, sin límite de altura.
- Si el criterio 1 de la F-VOL-003 no cabe en la medición, en este orden: ocultar la descripción
  debajo del título, reducir los márgenes, compactar el panel de etapas.
- Pantalla completa por debajo de 900 px: `ion-modal` con la clase nueva `modal-tela-cheia`. La clase
  actual `modal-liraa` solo ocupa toda la pantalla por debajo de 600 px.

### Datos de prueba

- `gerarLevantamentoVolume(estratos, bairros)` en `levantamento.objectmother.ts`, que genera
  `EstratoApp` con todas las situaciones de la F-VOL-002 (algunos sin inmuebles, con alerta, sin
  barrios, con barrios que no coinciden, sorteados, desactualizados), para que todos los filtros
  tengan conteo.
- En desarrollo (`environment.production` falso), el `AppComponent` expone
  `window.liraaDev.gerarVolume(500, 5)`, que graba el levantamiento a través del store. No existe en
  el build de producción.

### Fases

Cada fase termina con `npm test` y `npm run build` sin errores. (`npm run lint` está roto desde antes
de esta spec.)

1. `normalizarTexto` y funciones puras de `estratos.ts`, con pruebas; `jornada.ts` y
   `gerenciar.page.ts` pasan a usarlas.
2. Componente `app-lista-estratos` y etapa 2 usando el componente (todavía sin límite de altura).
3. Diseño en el PC: modificador `.lista-detalhe`, totales arriba, encabezado del detalle, navegación
   y atajos en la etapa 2.
4. Celular: selector y lista en pantalla completa en la etapa 2.
5. Etapa 3: reemplazar `ion-segment` por el componente, totales de la etapa 3, estado vacío
   (`#semEstratos`) dentro del nuevo diseño.
6. Rendimiento: generar 500 × 5 y el estrato pesado, medir la F-VOL-006. Si falla, en este orden:
   recalcular solo el estrato cambiado al guardar (hoy `atualizarPlano` se ejecuta en todos), quitar
   el `console.log` del levantamiento entero en `levantamento.service.ts`, y por último
   desplazamiento virtual (`@angular/cdk/scrolling`, desplazando con `scrollToIndex`).
7. Validación en el navegador (manual, con mediciones anotadas en la PR) en 1366 × 768 y
   375 × 812 px; actualizar F-PLA-001 y F-SOR-001 en [plan y sorteo](plano-e-sorteio.md), registrar
   el problema de la prueba con 44 estratos como resuelto en las etapas 2 y 3 y agregar a la skill
   `liraa-app/.claude/skills/padrao-digital-govbr/SKILL.md` el patrón lista y detalle para volúmenes
   grandes.

### Casos de prueba

- `estratos.spec.ts`:
  - situación de cada fila de las dos tablas de la F-VOL-002, incluidos los empates;
  - la suma de los conteos es igual al total;
  - búsqueda: "123", "12" (orden), "sao" con acentos y mayúsculas, número antes que barrio;
  - `vizinho`: extremos, filtro activo, estrato elegido oculto.
- `lista-estratos.component.spec.ts`:
  - 10 estratos sin búsqueda, 11 con;
  - conteos de los filtros;
  - lista vacía y "Borrar búsqueda y filtros";
  - Alt + ↓ dentro de un campo pide guardar antes de cambiar;
  - elegir no cambia el desplazamiento.
- `plano.page.spec.ts`:
  - agregar limpia los filtros, elige y enfoca el nuevo estrato;
  - eliminar mantiene una selección válida;
  - "Con alerta" no depende de los barrios.
- `sorteio.page.spec.ts`: sin pestañas; totales "X de N sorteados".
