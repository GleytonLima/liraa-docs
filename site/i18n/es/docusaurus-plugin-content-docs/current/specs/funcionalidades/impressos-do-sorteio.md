# Funcionalidad: impresos del sorteo (lista de manzanas y hoja de campo)

- **Estado:** Implementada en `liraa-app` (2026-11-28). `gerarRelatorioSorteioAmostra` marcado como
  obsoleto desde la 0.0.5 de la calculadora; todavía presente en la 0.0.7.
- **Base:** [plan y sorteo](plano-e-sorteio.md) F-SOR-003 ("Descargar PDF");
  [estudio del sistema oficial](../../sistema-oficial/sistema-liraa-lia-desktop.md);
  manual del LIRAa (Ministerio de Salud, 2013), secciones 4.3, 5 y 6.1 y Anexo III;
  [ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md) (sistema oficial como referencia);
  [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (cálculo en la biblioteca).
- **Reglas de dominio:** RN-SOR-003 (sorteo continuo), RN-SOR-004 ("No inspeccionar"),
  RN-AMO-002 (fracción inspeccionada en la manzana: 50% o 20%).

## Contexto

**Qué hace el sistema oficial.** En la pantalla "Definição de quarteirões", el botón **Imprimir**
tiene dos opciones: "todos los barrios del estrato actual" o "el barrio actual". La impresión trae
estrato, barrio, manzanas, manzanas a trabajar y las manzanas sorteadas (tabla `DefinicaoQuart`). El
manual dice para qué sirve: **facilitar la distribución de los supervisores y agentes**. El PDF
actual de la app (`gerarRelatorioSorteioAmostra`, en la calculadora) sigue esa impresión.

**Qué lleva el agente a la calle.** El formulario oficial de campo es el **Boletim de Campo e
Laboratório (BCL)**, del Anexo III del manual: una línea por inmueble visitado (manzana, inmueble,
trabajado, cerrado o rechazado, recipientes con foco). La app no reemplaza el BCL.

**Qué falta.** Ni el sistema oficial ni el manual tienen una hoja para que el supervisor y el agente
controlen **cuáles manzanas sorteadas ya se hicieron**. No hay modelo público. Hoy eso se hace a
mano sobre la lista impresa.

**Defectos del PDF actual:**

1. Parte el número en medio de la celda ("103,1" en una línea y "07" en la otra).
2. Imprime los estratos con **sorteo desactualizado** (F-SOR-002), cuyos números ya no valen.
3. Nombre "Liraa App", título "Sorteio Quarteirões", encabezado verde agua fuera del Padrão Digital
   ([ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md)).
4. No indica la regla de campo (cuántos inmuebles inspeccionar en la manzana) ni cuándo se hizo el
   sorteo.
5. Se genera dentro de la biblioteca de cálculo: cada ajuste visual exige publicar una versión nueva
   de ella.

## F-IMP-001 — Lista de manzanas sorteadas

Mismo contenido y finalidad que la impresión oficial (distribuir el trabajo), corregida.

- **Título:** "Lista de manzanas sorteadas". Encabezado con "LIRAa", municipio – UF, período,
  tipo (LIRAa) y la fecha y hora de generación.
- **Una sección por estrato:** "Estrato N", inmuebles, manzanas de la muestra, manzana inicial,
  fecha y hora del sorteo y la regla de campo ("Inspeccionar el 20% de los inmuebles de cada
  manzana: hace uno, salta cuatro", o 50% / "hace uno, salta uno", según RN-AMO-002).
- **Tabla por barrio, en el orden del sorteo:** barrio, manzanas del barrio, manzanas a
  trabajar y las manzanas sorteadas. Los números se separan con coma y espacio y **nunca se
  parten**: el salto de línea solo ocurre entre números.
- Un barrio sin manzanas sorteadas muestra **"No inspeccionar"** (RN-SOR-004).
- Un estrato **no sorteado** o con **sorteo desactualizado** no entra con números: aparece solo la
  línea "Estrato N — sorteo pendiente" (o "desactualizado: rehacer el sorteo"), para que nadie use
  manzanas que no valen.
- Vertical (A4), Padrão Digital: texto oscuro sobre blanco, encabezado de tabla azul oscuro,
  fuente sin serifa de al menos 10 pt; pie "Página X de Y".

**Criterios de aceptación:**

1. Con la manzana 107 en un barrio, "107" aparece entero en una única línea del PDF.
2. Un estrato con sorteo desactualizado no muestra ningún número de manzana.
3. El encabezado tiene "LIRAa", el municipio y el período; el estrato trae la manzana inicial y la
   regla de campo.

## F-IMP-002 — Hoja de campo del estrato

Para que el supervisor distribuya las manzanas y el agente marque lo que ya hizo. Complementa el BCL:
la hoja controla **manzanas**; el BCL registra **inmuebles**.

- **Una hoja (o más) por estrato,** empezando en página nueva.
- **Encabezado:** "Hoja de campo — Estrato N", municipio – UF, período, manzana inicial, la regla
  de campo (como en la F-IMP-001) y líneas para "Supervisor" y "Agente(s)".
- **Por barrio, en el orden del sorteo:** título con el nombre del barrio y cuántas manzanas
  trabajar; después **una línea por manzana sorteada**, con las columnas:

  | Hecho | Manzana | Agente | Fecha | Inmuebles visitados | Observación |
  |---|---|---|---|---|---|
  | ☐ | 2 | | | | |

  - "Hecho" es un cuadrado para marcar a mano; los demás campos quedan en blanco para llenar.
  - Líneas de al menos 8 mm de alto, para escribir a mano.
- Un barrio **"No inspeccionar"** aparece con el nombre y el aviso "No inspeccionar: ninguna manzana
  sorteada", sin líneas.
- Cuando la tabla de un barrio pasa de página, el encabezado de las columnas y el nombre del barrio
  ("Centro — continuación") se repiten.
- **Al final del estrato, cuadro de verificación:** manzanas a trabajar en el estrato, espacio para
  "hechas" y "faltan", y "Verificado por ________ el ___/___/_____".
- Mismas reglas de estrato no sorteado o desactualizado de la F-IMP-001: la hoja de ese estrato no
  se genera, y la app avisa cuáles quedaron fuera.

**Criterios de aceptación:**

1. Un estrato de 83 manzanas sorteadas en 4 barrios genera 83 líneas de manzana, agrupadas
   en los 4 barrios, en el orden del sorteo, más el cuadro de verificación.
2. Al pasar de página en medio de un barrio, la página siguiente repite el encabezado de las
   columnas y el nombre del barrio con "— continuación".
3. Un barrio "No inspeccionar" aparece sin líneas, con el aviso.

## F-IMP-003 — Dónde descargar y qué entra

En la etapa 3 (barrios y sorteo), en lugar del botón "Descargar PDF":

- **"Descargar lista"** y **"Descargar hoja de campo"**, cada uno con la opción **"Este estrato"** o
  **"Todos los estratos sorteados"** (como las dos opciones del sistema oficial).
- Los botones quedan deshabilitados mientras no haya ningún estrato sorteado válido.
- Al generar "todos", si algún estrato está pendiente o desactualizado, la app avisa cuántos y cuáles
  quedaron fuera ("Los estratos 4 y 7 quedaron fuera: sorteo desactualizado").
- El archivo tiene un nombre que dice qué es: `relacao-quarteiroes-alvaraes-am-2026-11.pdf`,
  `folha-campo-estrato-1-alvaraes-am-2026-11.pdf` (sin tildes, municipio y mes del período).
- **"Compartir lista"** (texto) sigue como está (F-SOR-003).

**Criterio de aceptación:** con 3 estratos, siendo 1 desactualizado, "Todos los estratos sorteados"
genera el PDF con 2 estratos y avisa que el tercero quedó fuera.

## F-IMP-004 — Generación en la app

- Los PDFs pasan a generarse en la **app** (`jspdf` y `jspdf-autotable`, que la app ya usa), a partir
  de los datos del sorteo (`dadosAmostra`) y de las funciones de situación (`situacaoSorteio`) de
  `estratos.ts`. La impresión es presentación, no regla de cálculo: queda fuera de la biblioteca
  ([ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md)).
- La regla de campo (50% o 20%) y la manzana inicial vienen de la calculadora (RN-AMO-002,
  RN-SOR-001), como ya ocurre en el resumen del plan.
- `gerarRelatorioSorteioAmostra` de la calculadora queda marcado como obsoleto en la próxima versión
  y sale después de que la app deje de usarlo.

## Fuera del alcance

- **Marcar manzanas hechas dentro de la app** (lista de verificación digital, sincronizada entre
  agentes): depende de validar la demanda con coordinadores
  ([decisiones de experiencia](../../ux/decisoes-de-experiencia.md#o-que-ainda-não-foi-validado-com-usuários)).
- Generar o imprimir el **BCL**: es un formulario oficial del Ministerio de Salud y se sigue usando
  como está.
- Mapa o croquis de las manzanas ([ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md)).

## Plan de implementación (concluido el 2026-11-28)

1. `liraa-app/src/app/levantamento/impressos-sorteio.ts`: funciones puras que arman el contenido de
   las dos impresiones (secciones, tablas, avisos) a partir de los estratos, con pruebas; y la
   generación del PDF con `jspdf-autotable` (`didParseCell` para no partir números, encabezado
   repetido por página).
2. Etapa 3: cambiar "Descargar PDF" por "Descargar lista" y "Descargar hoja de campo", con la
   elección del alcance y el aviso de los estratos que quedaron fuera.
3. Pruebas: números sin salto (texto de las celdas), estratos desactualizados fuera, 83 líneas en
   4 barrios, "No inspeccionar", continuación de barrio entre páginas, nombre del archivo.
4. Revisar los PDFs generados con el levantamiento de prueba de Alvarães y con un barrio de nombre
   largo.
5. Calculadora: marcar `gerarRelatorioSorteioAmostra` como obsoleto en la próxima versión.
6. Actualizar F-SOR-003 en [plan y sorteo](plano-e-sorteio.md).
