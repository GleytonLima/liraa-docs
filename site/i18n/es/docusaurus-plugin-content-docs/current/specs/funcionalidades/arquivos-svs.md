# Funcionalidad: archivos para la vigilancia (.lira y .lia)

- **Estado:** Implementada (2026-11-28) en la calculadora 0.0.5, publicada en npm el 2026-11-30, y en
  `liraa-app`. Falta la comparación con el programa oficial (cuestiones abiertas).
- **Base:** [decisiones de experiencia](../../ux/decisoes-de-experiencia.md#decisões-por-tela) (Entrega: el archivo es "la
  entrega obligatoria", el envío al servidor es opcional); [jornada](jornada.md) F-JOR-001, F-JOR-002
  y F-JOR-007; [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (reglas en la
  biblioteca); [ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md) (programa
  oficial como referencia); [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md)
  ("el archivo `.lira`/`.lia` sigue idéntico al oficial");
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md) (PC y PWA como objetivo principal);
  [estudio del sistema oficial](../../sistema-oficial/sistema-liraa-lia-desktop.md).
- **Reglas de dominio:** RN-GER-001 a RN-GER-003, RN-IND-003, RN-IND-006, RN-IND-007,
  RN-ARQ-001 a RN-ARQ-005.
- **Después de esta:** [flujo del LIA](fluxo-lia.md), que usa el generador del `.lia` definido aquí.

## Contexto

El programa oficial (el "LIRAa-LIA Municípios", en Delphi) graba, al final del levantamiento, un
archivo de texto con los índices del municipio: `.lira` en el LIRAa (pantalla "Arquivo para a SVS",
`TFormSVS`) y `.lia` en el LIA (`TFormLIA`). El municipio entrega ese archivo a la vigilancia estatal,
que lo remite a la Secretaria de Vigilância em Saúde (SVS). Reemplazar el programa oficial depende de
generar ese archivo igual al suyo.

La app genera los dos en la etapa de Entrega (F-ARQ-004).

**Referencia real:** `liraa-backend-serverless/docs/Alvarães-AM.lira`, grabado por el programa
oficial: 32 líneas terminadas en `0D 0A`, sin BOM, `ã` = `0xE3`, líneas 1 y 2 `1` y `30`, período
"Um periodo de 2022" en la línea 27, IBGE `130002` en la línea 28, líneas 31 y 32 vacías. Los valores
de las líneas 5 a 26, 29 y 30 son enteros de prueba (1 a 24), sin relación entre sí.

## F-ARQ-001 — Contenido del `.lira`

El archivo del LIRAa tiene las 32 líneas de RN-ARQ-001, calculadas a partir del **resumen del
levantamiento** (el mismo enviado al servidor), para que archivo y envío nunca diverjan:

| Línea | Contenido | Origen |
|---|---|---|
| 1 / 2 | `1` / `30` | constantes |
| 3 / 4 | nombre del municipio (como en el registro) / UF | registro |
| 5 / 6 | IIP / IB del *Ae. aegypti* del municipio | RN-IND-007 (razón de las sumas) |
| 7 / 8 | estratos de riesgo bajo: cantidad / % | RN-IND-006, RN-IND-007 |
| 9 / 10 | estratos de riesgo medio: cantidad / % | ídem |
| 11 / 12 | estratos de riesgo alto: cantidad / % | ídem |
| 13 a 26 | A1, A2, B, C, D1, D2, E: cantidad e ITR, alternados, en ese orden | RN-IND-003, sumas de todos los estratos |
| 27 | período | F-ARQ-003 |
| 28 | código IBGE de 6 dígitos | RN-ARQ-005 |
| 29 / 30 | IIP / IB del *Ae. albopictus* del municipio | RN-IND-007 |
| 31 / 32 | vacías | |

- **% de estratos por franja (líneas 8, 10 y 12) con 2 decimales**, como el programa oficial
  (`Format('%1f')`). La app muestra 1 decimal en las pantallas (RN-IND-007), pero el archivo sigue al
  oficial (ADR-0010). Ej.: 1 de 3 estratos → `33,33` en el archivo y "33,3%" en la pantalla.
- El % es sobre **todos los estratos** del levantamiento, incluso los sin IIP (RN-GER-003), como en
  `classificarEstratosSegundoIIP`.

**Criterios de aceptación:**

1. Para un levantamiento de Alvarães – AM (IBGE `1300029` en el registro), las líneas 1 a 4, 28, 31
   y 32 son, byte a byte, iguales a las del `Alvarães-AM.lira` real.
2. 3 estratos con IIP 0,5, 2,0 y 4,2: líneas 7 a 12 = `1`, `33,33`, `1`, `33,33`, `1`, `33,33`.
3. Depósitos del municipio A1 0, A2 3, B 4, C 0, D1 0, D2 2, E 0: líneas 13 a 26 =
   `0`, `0`, `3`, `33,3`, `4`, `44,4`, `0`, `0`, `0`, `0`, `2`, `22,2`, `0`, `0`.

## F-ARQ-002 — Contenido del `.lia`

El generador del `.lia` queda listo en esta entrega, pero el botón solo aparece con el [flujo del LIA](fluxo-lia.md).
Layout de RN-ARQ-004, con los índices del municipio en el LIA:

| Línea | Contenido |
|---|---|
| 1 / 2 | `1` / `30` |
| 3 / 4 | municipio / UF |
| 5 / 6 | IIP / IB del *Ae. aegypti* |
| 7 a 20 | A1, A2, B, C, D1, D2, E: cantidad e ITR, alternados |
| 21 / 22 | período / código IBGE de 6 dígitos |
| 23 / 24 | IIP / IB del *Ae. albopictus* |
| 25 a 32 | vacías |

**Criterio de aceptación:** con IIP 2,0, IB 3,0, los depósitos del criterio 3 de F-ARQ-001, sin
*Ae. albopictus*, del 02/11/2026 al 06/11/2026 en Alvarães – AM, el archivo es:

```
1 · 30 · Alvarães · AM · 2 · 3 · 0 · 0 · 3 · 33,3 · 4 · 44,4 · 0 · 0 · 0 · 0 · 2 · 22,2 · 0 · 0 ·
02/11/2026 a 06/11/2026 · 130002 · 0 · 0 · (8 linhas vazias)
```

(un valor por línea; `·` separa las líneas solo en este texto). No hay un `.lia` oficial de
referencia: este archivo se arma a mano a partir de RN-ARQ-004 y queda marcado como *probable* hasta
la comparación con el programa oficial.

## F-ARQ-003 — Formato de los dos archivos

- **Codificación Windows-1252**, sin BOM; **CRLF** después de cada una de las 32 líneas, incluso las
  vacías (RN-ARQ-002). La conversión usa una tabla propia, sin dependencias: U+0000 a U+007F y
  U+00A0 a U+00FF se convierten en el mismo byte; los 27 caracteres del rango `0x80`–`0x9F` de
  Windows-1252 (ej.: `€` → `0x80`, `–` → `0x96`) usan la tabla fija; cualquier otro se convierte en
  `?` (`0x3F`). Los 5.569 nombres de `estados.json` caben en Windows-1252 (verificar en la prueba).
- **Números**, todos por un único formateador (`formatarNumeroSVS`):
  - redondea con `customRound` (RN-GER-001): 1 decimal para índices e ITR, 2 decimales para el % de
    estratos por franja (F-ARQ-001), 0 decimales para cantidades;
  - **coma** como separador decimal;
  - **sin ceros a la derecha**: `2,0` → `2`, `33,30` → `33,3`.

  *Probable:* el programa graba los índices como texto `%.1f` en campos Double de Access y escribe el
  archivo a partir de esos campos, lo que da la forma de `FloatToStr` (`2`, `33,3`). La coma viene del
  separador de Windows en portugués. Ver las cuestiones abiertas.
- **Período (línea 27 del `.lira`, 21 del `.lia`):** en el programa oficial es un campo de texto
  libre del registro. La app no tiene ese campo y lo completa con `dd/mm/aaaa a dd/mm/aaaa`, a partir
  del inicio y del fin (`formatarDataDDMMYYY`). Es un valor distinto, no un formato distinto.
- **Código IBGE con 6 dígitos** (RN-ARQ-005): la app guarda 7 (con el dígito verificador); el archivo
  usa `Math.trunc(municipioIBGE / 10)` cuando haya 7 dígitos (`1300029` → `130002`).
- **Nombre:** `<Município>-<UF>.lira` o `.lia`, con el nombre como en el registro, tildes incluidas
  (RN-ARQ-003): `Alvarães-AM.lira`.

**Criterios de aceptación:**

1. El archivo tiene 32 líneas y exactamente 32 secuencias `0D 0A`, y no empieza con `EF BB BF`.
2. "Alvarães" sale como `41 6C 76 61 72 E3 65 73`; `–` sale como `96`; `Ł` sale como `3F`.
3. `formatarNumeroSVS`: 2 → `2`; 2,0 → `2`; 33,3 → `33,3`; 100 → `100`; 0 → `0`; 33,333 con 2
   decimales → `33,33`; 1,05 con 1 decimal → `1,1` (desempate de RN-GER-001).

## F-ARQ-004 — Descargar el archivo y concluir la entrega

- **Dónde:** en la pantalla de Entrega ([jornada](jornada.md) F-JOR-009; antes, el modal de envío),
  el botón **"Descargar archivo .lira"** (en el LIA, **"Descargar
  archivo .lia"**), antes de **"Enviar al servidor"**. Texto de ayuda: "Archivo en el formato del
  programa oficial, para entregar a la vigilancia estatal. No necesita internet."
- **Vista previa:** debajo del botón, **"Ver contenido del archivo"** abre las 32 líneas numeradas
  (sección 5.7 del plan de experiencia). Sirve también para comparar con el programa oficial.
- **Cuándo queda disponible:** registro concluido y consolidado concluido (F-JOR-002). Si no, el
  botón queda deshabilitado con el motivo al lado: "Complete el consolidado para generar el archivo".
- **Cómo descarga** (PC y PWA, ADR-0011): un servicio único de la app, `salvarArquivo(bytes, nome, tipo)`,
  usado también por los PDFs del sorteo. Descarga por `Blob` y enlace de descarga; cuando el
  navegador acepta compartir archivos (`navigator.canShare({ files })`, común en el celular), muestra
  también **"Compartir archivo"** (WhatsApp, correo electrónico). En Android (TWA del sitio,
  ADR-0017) vale el mismo camino del navegador.
- **Registro:** al descargar, la app guarda `arquivoSVS: { geradoEm, linhas }` en el levantamiento.
- **Entrega concluida** (cambia F-JOR-002) cuando **el archivo se generó con los datos actuales**
  (las `linhas` guardadas son iguales a las generadas ahora) **o** el levantamiento se envió al
  servidor (F-JOR-007). Si los datos cambian después de la descarga, la entrega muestra "Archivo
  desactualizado: descárguelo de nuevo" y vuelve a "En curso".
- El detalle de la etapa muestra lo que ocurrió: "Archivo generado el 28/11 · Enviado el 28/11", o
  solo uno de los dos.

**Criterios de aceptación:**

1. Con el consolidado con crítica, el botón está deshabilitado y muestra el motivo.
2. Descargar el archivo concluye la Entrega sin enviar al servidor; cambiar un número del
   consolidado después hace que la Entrega vuelva a "En curso" con el aviso de desactualizado.
3. La vista previa muestra 32 líneas numeradas, iguales a las del archivo descargado.

## Dónde está cada cosa

**Calculadora 0.0.5** (ADR-0004). Las funciones reciben el **resumen serializado** (la salida de
`LevantamentoResumo.serialize()`, el mismo objeto del envío), para que archivo y envío partan de los
mismos números:

```ts
export type ResumoSVS = ReturnType<LevantamentoResumo["serialize"]>;
export const gerarLinhasArquivoLira = (resumo: ResumoSVS): string[];   // 32 linhas, sem CRLF
export const gerarLinhasArquivoLia = (resumo: ResumoSVS): string[];    // 32 linhas, sem CRLF
export const codificarArquivoSVS = (linhas: string[]): Uint8Array;     // Windows-1252 + CRLF
export const nomeArquivoSVS = (resumo: ResumoSVS): string;              // "Alvarães-AM.lira" ou ".lia", pelo tipo
export const formatarNumeroSVS = (valor: number | null, casas: 0 | 1 | 2): string;
export const codigoIBGESeisDigitos = (codigo: number): number;
```

- El ITR se recalcula a partir de las cantidades con `calcularPercentualCriadouroLevantamento`, en el
  orden A1, A2, B, C, D1, D2, E (el resumen no garantiza el orden).
- El % por franja viene de `classificacoes_estrato_iip_aegypti[].percentual`, que el resumen ya lleva
  sin redondear; el generador redondea con 2 decimales. Por eso el resumen **sigue** llevando el %
  sin redondear: el 1 decimal de RN-IND-007 se aplica solo en la visualización.
- Un índice nulo (RN-GER-003) se graba como `0`, como el índice municipal.
- Período: `formatarDataDDMMYYY` en inicio y fin.

**App:** botón y vista previa en la Entrega, `salvarArquivo` (`salvar-arquivo.ts`), `arquivoSVS` en el
levantamiento y situación de la Entrega en `calcularJornada`.

## Alternativas consideradas

| Alternativa | Decisión | Motivo |
|---|---|---|
| % por franja con 1 decimal en el archivo, como en las pantallas | No | ADR-0010: el archivo sigue al oficial; desviarse exigiría una ADR nueva |
| Generar el archivo en el backend | No | La entrega no puede depender de inicio de sesión ni de internet (sección 5.7) |
| Generar a partir del levantamiento guardado, y no del resumen | No | Dos fuentes de números para el archivo y el envío |
| Crear en el registro un campo de período en texto libre, como el oficial | No, por ahora | Un campo más para el usuario; el intervalo de fechas responde a la misma pregunta. Revisar si la SVS lo rechaza |
| Entrega solo por el envío al servidor | No | Contradice la sección 5.7: el municipio que solo entrega el archivo nunca concluiría |

## Cuestiones abiertas

Todas se resuelven de la misma manera: generar el mismo levantamiento en el programa oficial
(Windows en portugués) y en la app y comparar los bytes. Responsable: autor del TCC, antes de marcar
la spec como Implementada.

1. Coma decimal y ausencia de ceros a la derecha (`2` o `2,0`).
2. % por franja con 2 decimales (`33,33`) y la forma de 100% y 0%.
3. Si la importación de la vigilancia estatal acepta el período como intervalo de fechas.
4. Si el `.lia` real tiene el layout de RN-ARQ-004.

Si alguna respuesta diverge, solo cambian `formatarNumeroSVS` o el generador; el resto no.

## Fuera del alcance

- El flujo del LIA (jornada sin estratos, consolidado del municipio): [flujo del LIA](fluxo-lia.md).
- Generar el archivo a partir de envíos en el panel del administrador.
- Leer (importar) archivos `.lira` y `.lia`.
- Enviar el archivo directamente a la SVS (no hay un servicio público para eso).

## Pendiente

Comparar con el programa oficial (cuestiones abiertas) y ajustar `formatarNumeroSVS` si es necesario.
