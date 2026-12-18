# Funcionalidad: importación de planillas (estratos, barrios y consolidado)

- **Estado:** Propuesta el 2026-12-17. La hipótesis de uso todavía no se confirmó con municipios
  (F-IMT-000).
- **Base:** [volumen](volume.md) (lista y detalle; la "importación en lote" quedó para esta spec);
  [plan y sorteo](plano-e-sorteio.md) (F-PLA-001, F-SOR-001, F-SOR-002);
  [jornada](jornada.md) (etapas 2 a 4); [flujo del LIA](fluxo-lia.md) (F-LIA-003);
  [lectura del boletín por foto](leitura-por-foto.md) (F-FOT-006, misma revisión);
  [idiomas](idiomas.md) (números en el formato del idioma); [copia de seguridad](copia-de-seguranca.md).
- **Reglas de dominio:** RN-AMO-003 y RN-AMO-008 (plan), RN-SOR-002 a RN-SOR-005 (barrios y
  sorteo), RN-CON-001 a RN-CON-003 (consolidado).

## Contexto

**Hipótesis:** entre el papel y el sistema, muchos municipios pasan los datos por una planilla, para
guardar, sumar y revisar, y después digitan todo de nuevo en el sistema. Esto no se confirmó con
técnicos. Hay indicios:

- El manual del Ministerio de 2005 hacía el LIRAa en una planilla de Excel ("Cálculo de Parâmetros
  LIRAa" (Cálculo de Parámetros LIRAa), "Planilha de Entrada de Dados" (Planilla de Entrada de
  Datos), pestaña "Índices"). El programa de computadora vino después.
- La lista de estratos, barrios y manzanas viene del reconocimiento geográfico del municipio, que
  suele estar en planilla.
- La spec de [volumen](volume.md) ya registra que el coordinador digita "a partir de planillas y
  boletines", y la etapa 3 ya acepta **Pegar lista de barrios** (F-SOR-001).

En un municipio grande (hasta 500 estratos, F-VOL-001), digitar el plan, los barrios y el consolidado
de nuevo es el trabajo más largo del levantamiento. Esta spec permite traer esos datos de una planilla
de dos formas:

1. **Pegar desde la planilla:** copiar líneas de cualquier planilla y pegarlas en la app, indicando
   qué es cada columna.
2. **Planilla modelo:** descargar de la app una planilla ya con los estratos del levantamiento,
   llenarla e importarla de vuelta.

Todo ocurre **en el dispositivo**: ningún archivo va al servidor, y funciona sin internet.

## F-IMT-000 — Confirmar la hipótesis (antes de implementar)

1. Preguntar a técnicos del piloto, de otros municipios o a quien comentó en la tienda:
   - "¿Ustedes usan una planilla entre el boletín y el sistema? ¿Pueden mandar una, aunque esté
     vacía?"
   - "¿De dónde viene la lista de estratos, barrios y manzanas?"
   - "¿Cuánto tiempo lleva digitar un ciclo en el sistema?"
2. Con al menos tres planillas reales (sin datos personales), verificar si las columnas de F-IMT-001
   cubren lo que ellas tienen y ajustar los nombres y sinónimos de F-IMT-002.
3. Si nadie usa planilla, esta spec se archiva; el pegado de barrios de la etapa 3 continúa.

## F-IMT-001 — Qué se importa

Tres tablas, una por etapa. Los nombres de las columnas aparecen en el idioma de la app.

| Tabla | Etapa | Columnas | Clave |
|---|---|---|---|
| **Estratos** | 2 (plan) | estrato, inmuebles, manzanas | número del estrato |
| **Barrios** | 3 (barrios y sorteo) | estrato, orden, barrio, manzanas | estrato + orden |
| **Consolidado** | 4 | estrato, inmuebles inspeccionados; *Ae. aegypti* en TB y en otros; recipientes con *Ae. aegypti* A1, A2, B, C, D1, D2, E; *Ae. albopictus* en TB y en otros; recipientes con *Ae. albopictus* | número del estrato |

- **LIA:** solo el consolidado, con una línea y sin la columna de estrato (F-LIA-003). Las etapas 2
  y 3 no existen en el LIA.
- Barrios: el orden decide el sorteo continuo (RN-SOR-003). Sin la columna de orden, vale el orden de
  las líneas en la planilla.
- No se importan: sorteo (siempre se hace en la app, F-SOR-002), revisión, entrega ni datos de otro
  levantamiento.

## F-IMT-002 — Pegar desde la planilla

1. En las etapas 2, 3 y 4, el encabezado de la etapa gana **Importar** (menú con **Pegar desde la
   planilla**, **Descargar planilla modelo** e **Importar planilla modelo**). La etapa 3 mantiene el
   "Pegar lista de barrios" de hoy dentro del detalle del estrato; el pegado de aquí trae barrios de
   **varios estratos** a la vez.
2. **Pegar desde la planilla** abre un modal con un área de texto. El técnico copia las líneas en la
   planilla (Excel, LibreOffice, Hojas de cálculo de Google) y las pega. Separadores aceptados:
   tabulación (lo que copia la planilla), punto y coma, y coma fuera de un número.
3. La app muestra una vista previa con las 5 primeras líneas y, encima de cada columna, un **campo de
   selección** con lo que ella es (las columnas de la tabla de la etapa o "Ignorar"):
   - si la primera línea tiene nombres reconocidos (por ejemplo "Estrato", "Inmuebles", "Manz.",
     "Insp.", "A1"…), se vuelve encabezado y las columnas ya vienen elegidas;
   - sin encabezado reconocido, las columnas vienen en el orden de F-IMT-001, y el técnico ajusta;
   - la elección queda guardada en el dispositivo para la próxima vez que pegue en la misma etapa.
4. Números en el formato del idioma de la app (F-IDI): "1.234" y "1234" valen mil doscientos
   treinta y cuatro en español. Un número con parte decimal es error (todas las columnas son
   conteos).
5. Hasta **20.000 líneas** por pegado. **Continuar** lleva a la revisión (F-IMT-005).

## F-IMT-003 — Planilla modelo

1. **Descargar planilla modelo** genera en el dispositivo un `.xlsx` llamado
   `liraa-<municipio>-<periodo>.xlsx` (sin tildes ni espacios), con:
   - pestaña **Acerca de**: municipio, tipo, período, fecha de generación y versión del modelo, con
     la instrucción "Llene las pestañas e importe en el LIRAa. No cambie los nombres de las
     columnas.";
   - una pestaña por cada tabla de F-IMT-001 que exista en el tipo del levantamiento, **ya con los
     datos actuales** del levantamiento (estratos registrados, barrios y consolidado), y líneas vacías
     para completar;
   - encabezado fijo e inmovilizado; validación de datos en las celdas de número (entero ≥ 0).
2. La planilla descargada sirve también para **guardar y trabajar** los datos fuera de la app. No
   reemplaza la [copia de seguridad](copia-de-seguranca.md): no lleva sorteo, revisión ni historial.
3. **Importar planilla modelo** acepta `.xlsx` y `.csv` de hasta 5 MB:
   - `.xlsx` con las pestañas del modelo: lee cada pestaña por el nombre y las columnas por el
     encabezado, en cualquier orden;
   - `.xlsx` de otro levantamiento (pestaña Acerca de con otro municipio o período): avisa "Esta
     planilla es de {municipio} – {período}" y deja continuar;
   - `.xlsx` sin las pestañas del modelo, o `.csv`: abre el flujo del pegado (F-IMT-002) con el
     contenido de la primera pestaña, para que el técnico diga qué es cada columna;
   - las fórmulas valen por el resultado ya calculado en la planilla.
4. La lectura del archivo usa una biblioteca en el dispositivo (elección en la implementación),
   cargada solo al abrir la importación, para no hacer más pesada la app.

## F-IMT-004 — Validación

Antes de mostrar la revisión, se verifica cada línea. Los errores bloquean la línea; las alertas no.

1. **Errores:** número vacío donde es obligatorio (estratos: inmuebles y manzanas; barrios: nombre y
   manzanas), número negativo o con decimal, texto en una columna de número, estrato que no existe
   en el levantamiento (barrios y consolidado), misma clave repetida en la planilla.
2. **Consolidado:** una celda vacía vale 0, con la alerta "Celdas vacías contadas como 0" mostrando
   cuántas.
3. **Alertas**, las mismas de la digitación:
   - estratos: composición recomendada (RN-AMO-008);
   - barrios: suma de las manzanas de los barrios diferente de las manzanas del estrato (RN-SOR-005);
   - consolidado: crítica del LIRAa y del LIA (RN-CON-002, RN-CON-003); inspeccionados por encima de
     los programados.
4. Cada error dice la línea de la planilla y el motivo: "Línea 14: inmuebles está vacío".

## F-IMT-005 — Revisar y aplicar

Mismo estándar de la revisión de la lectura por foto (F-FOT-006).

1. La pantalla muestra el resumen por estrato: **nuevo**, **cambia** ("Estrato 3: inmuebles 9.800 →
   10.120") o **igual**, y la lista de errores y alertas.
2. Con errores, **Aplicar** queda deshabilitado, a menos que el técnico marque **Ignorar las {n}
   líneas con error**.
3. Los **estratos nuevos** (etapa 2) se crean con el número de la planilla. Un estrato que existe en
   la app y no está en la planilla **no se elimina**.
4. Los **barrios** de un estrato importado **reemplazan** la lista entera de barrios de ese estrato
   (el orden importa en el sorteo, así que mezclar listas no tiene sentido).
5. **Estratos ya sorteados:** si la importación cambia inmuebles, manzanas o barrios de un estrato
   sorteado, la revisión lista esos estratos aparte, con la opción **No cambiar estratos ya
   sorteados** marcada. Desmarcada, cambian y el sorteo queda **desactualizado** (F-SOR-002).
6. **Valores ya digitados en el consolidado:** como en F-FOT-006, aplicar pregunta **Reemplazar por
   los valores de la planilla** o **Mantener los digitados** (alerta con la negación primero).
7. Los campos que vinieron de la planilla muestran la etiqueta **"De la planilla"** hasta que se
   editen a mano.
8. Después de aplicar, el aviso "Importación aplicada: {n} estratos" trae **Deshacer**, que vuelve el
   levantamiento al estado de antes, mientras el técnico no salga de la etapa.

## F-IMT-006 — Privacidad y desempeño

1. El archivo y el texto pegado se leen solo en el dispositivo y no se guardan: después de aplicar o
   cancelar, solo quedan los valores en el levantamiento.
2. Ninguna llamada al servidor; funciona sin internet.
3. Con 500 estratos y 10.000 barrios, la revisión aparece en hasta 2 segundos en un PC común, y la
   pantalla no se congela durante la lectura.

## Criterios de aceptación

1. Copiar 44 líneas de estratos de Excel (estrato, inmuebles, manzanas) y pegarlas en la etapa 2 crea
   los 44 estratos con los valores correctos, y los totales del municipio coinciden con los de la
   planilla.
2. Una planilla con "1.234" en inmuebles importa 1234 en español; "12,5" en manzanas se rechaza con
   la línea y el motivo.
3. Descargar la planilla modelo de un levantamiento, llenar el consolidado de 3 estratos e importarla
   muestra "cambia" en esos 3 e "igual" en los demás.
4. Importar barrios para un estrato sorteado, con **No cambiar estratos ya sorteados** marcado, no
   cambia el estrato ni deja el sorteo desactualizado.
5. **Deshacer** justo después de aplicar vuelve todos los valores y estratos a lo que eran.
6. Con el dispositivo sin internet, todo funciona.

## Fuera de esta versión

- **Leer cualquier planilla automáticamente**, con un modelo de IA proponiendo qué es cada columna.
  Queda para después de F-IMT-000, con planillas reales; el pegado con elección de columnas cubre ese
  caso a mano.
- Importar el boletín línea por línea (es la lectura por foto, [F-FOT](leitura-por-foto.md)).
- Importar archivos `.lira` y `.lia` del sistema oficial ([archivos de la SVS](arquivos-svs.md)).
- Importar levantamientos enteros o varios levantamientos a la vez.
