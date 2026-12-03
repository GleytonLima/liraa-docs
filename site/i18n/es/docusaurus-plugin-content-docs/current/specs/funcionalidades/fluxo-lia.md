# Funcionalidad: flujo del LIA (sin estratos ni sorteo)

- **Estado:** Implementada (2026-11-30) en la calculadora 0.0.6, publicada en npm el 2026-11-30, y en
  `liraa-app`. Aprobada el 2026-11-28 (revisada con EGM).
- **Depende de:** [archivos para la vigilancia](arquivos-svs.md) (generador del `.lia`, `salvarArquivo`,
  regla de la Entrega).
- **Base:** [recorrido](jornada.md) ("Fuera del alcance de la Fase 1: … flujo del LIA sin estratos");
  [decisiones de experiencia](../../ux/decisoes-de-experiencia.md);
  [API de envíos](api-envios.md); [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md);
  [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md);
  [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (mapa coloreado por el IIP).
- **Reglas de dominio:** RN-GER-001 a RN-GER-003, RN-TIPO-001, RN-TIPO-002, RN-CON-001, RN-CON-003,
  RN-IND-001 a RN-IND-006.

## Contexto

Con menos de 2.000 inmuebles el municipio hace el **LIA** (RN-TIPO-001). En el programa oficial el
LIA es una sola pantalla (`TFormLIA`): total de inmuebles, porcentaje e inmuebles programados, el
consolidado del municipio, la crítica por especie, los índices y el archivo `.lia`. No hay estratos,
barrios ni sorteo (RN-TIPO-002).

Antes de esta spec, la app indicaba "usar un único estrato". Con eso:

- el LIA pasa por las etapas de plan de muestreo y sorteo, que no tiene;
- el estrato único calcula la muestra por la regla del LIRAa (RN-AMO-001), y no por el porcentaje del LIA;
- el estrato único entra en la clasificación de estratos por riesgo, que no se aplica al LIA.

## F-LIA-001 — Recorrido del LIA

El tipo siempre se **deriva** del total de inmuebles del registro (RN-TIPO-001), nunca se guarda. En
el LIA el recorrido tiene 4 etapas:

| Etapa | Pantalla | Concluida cuando |
|---|---|---|
| Registro | `levantamentos/gerenciar/:id` | municipio (nombre, UF e IBGE, de `estados.json`), inicio y fin del período y total de inmuebles (1 a 1.999) completos |
| Consolidado | `levantamentos/registrar/:id` | los 13 campos de datos de campo completos (`CAMPOS_DADOS_CAMPO`, cero cuenta como completo) y `criticarDadosCampo` sin pendientes |
| Revisión | `levantamentos/revisao/:id` | el usuario avanzó por la revisión con los datos actuales ([recorrido](jornada.md) F-JOR-009) |
| Entrega | `levantamentos/entrega/:id` | como en [archivos](arquivos-svs.md) F-ARQ-004: archivo `.lia` generado con los datos actuales, o envío al servidor hecho **como LIA** |

- El LIRAa sigue con las 6 etapas de F-JOR-001.
- La regla de F-JOR-002 vale igual: una etapa solo queda concluida si las anteriores lo están.
- La lógica del recorrido pasa a identificar las etapas por el **nombre** (`'consolidado'`,
  `'entrega'`), y no por el número: hoy `jornada.ts` prueba `numero === 4` para el texto "Continuar:
  consolidado del estrato X", y en el LIA la etapa 4 es la Entrega.

**Navegación en el LIA:**

- Registro → **"Avanzar"** lleva al consolidado (hoy `gerenciar.page.ts` `save()` va siempre a
  `plano/:id`).
- Consolidado → **"Volver"** lleva al registro (hoy `registrar.page.ts` `anterior()` va siempre a
  `sorteio/:id`).
- Consolidado → **"Siguiente: revisión"** usa la misma condición de la etapa: con un campo vacío, no
  avanza; un aviso lista los campos que faltan ("Falta completar: Recipientes (Aedes albopictus). Use
  0 cuando no haya."), los campos quedan marcados con "Complete. Use 0 si no hay." y el foco va al
  primero. La Revisión y la Entrega, abiertas desde el indicador de etapas, dan la misma lista en
  lugar de "Complete el consolidado" (2026-12-01, tras una prueba en el sitio: el botón dejaba pasar
  y la Revisión solo decía "Complete el consolidado").
- El indicador de etapas y la barra de navegación muestran solo las 4 etapas.
- Abrir `plano/:id` o `sorteio/:id` de un LIA: un guard de ruta redirige a
  `levantamentos/gerenciar/:id` con `replaceUrl`, sin aviso. Si el levantamiento no existe, vale el
  comportamiento de hoy (vuelve a la lista).
- Al guardar, el registro informa el tipo nuevo en la propia navegación: la grabación llega al store
  después de la navegación, y el guard leería el tipo anterior (LIA → LIRAa volvería al registro).

**Criterios de aceptación:**

1. Un levantamiento con 1.000 inmuebles muestra 4 etapas; "Avanzar" en el registro abre el consolidado.
2. Abrir `levantamentos/plano/:id` de ese levantamiento abre el registro.
3. Con el consolidado concluido y la revisión sin hacer, el próximo paso es "Continuar: revisión"
   (la Revisión ganó pantalla y condición propias en F-JOR-009).
4. Con todo completo menos "Recipientes — Aedes albopictus", "Siguiente: revisión" se queda en el
   consolidado, dice qué campo falta y lo marca; digitar 0 quita la marca y el botón pasa a avanzar.

## F-LIA-002 — Muestra en el registro

- El resultado que ya aparece **al digitar** el total de inmuebles pasa a decir lo que ocurre
  después, sin la nota "use un único estrato":
  > **LIA — 33% de los inmuebles**: 330 inmuebles programados, distribuidos por toda el área urbana
  > (hace uno, salta dos). No hay estratos ni sorteo.
- Con hasta 400 inmuebles: "**LIA — 100% de los inmuebles**: inspeccionar todos los 400 inmuebles."
- Los **inmuebles programados** siempre se calculan en el momento, `calcularAmostraLIA(total)`, y
  nunca se guardan. Cambiar el total de 1.000 a 1.600 cambia el programado de 330 a 320 en todas las
  pantallas.

**Cambio de tipo.** Cambiar el total puede cambiar el tipo. No se borra nada y no hay confirmación,
porque nada se pierde; el registro muestra una nota cuando hay datos del otro tipo guardados:

- LIA con estratos del LIRAa (algún estrato con inmuebles, barrios o datos de campo): "Los 3 estratos
  registrados se conservan y vuelven si el total es 2.000 o más."
- LIRAa con consolidado del LIA (algún campo completo): "El consolidado del LIA se conserva y vuelve
  si el total es menor que 2.000."

**Prerrequisito:** hoy el registro relee el levantamiento con `Levantamento.deserialize`, que
descarta campos (`quantidadeQuarteiroes` digitado, fecha y firma del sorteo), y graba los estratos de
vuelta. El registro pasa a grabar solo los campos del formulario y a mantener los estratos como están
guardados.

**Criterio de aceptación:** 2.500 inmuebles con 2 estratos sorteados → 1.000 → 2.500: los 2 estratos
vuelven con las manzanas digitadas y el sorteo válido (no desactualizado).

## F-LIA-003 — Consolidado del LIA

Misma pantalla y mismos campos que el consolidado del LIRAa (Resumen del Boletín de Campo), **una
vez, para el municipio**:

- Sin la lista de estratos (el acordeón del LIRAa). Título: "Consolidado del municipio · 330
  inmuebles programados".
- Campos (RN-CON-001): inmuebles inspeccionados; *Ae. aegypti* en terreno baldío (TB) y en otros
  inmuebles; depósitos con *Ae. aegypti* por tipo (A1, A2, B, C, D1, D2, E); *Ae. albopictus* en TB y
  en otros; depósitos con *Ae. albopictus*. Todos obligatorios (RN-CON-003).
- **Crítica:** `criticarDadosCampo`, sin cambios. Ya hace la crítica por especie (RN-CON-003); la
  combinada del LIRAa (RN-CON-002) nunca aparece cuando la por especie pasa.
- **Índices al lado, en vivo**, solo cuando no hay crítica ("con Verifique!, los índices no se
  calculan", RN-CON-003), en el mismo componente del LIRAa (`ResumoIndicesComponent`) en modo LIA:
  - IIP e IB de las dos especies (RN-IND-001, RN-IND-002);
  - ITR de A1 a E (RN-IND-003);
  - pérdida en la muestra (RN-IND-004), **vacía cuando inspeccionados ≥ programados**;
  - % de inmuebles positivos en TB y en otros, por especie (RN-IND-005);
  - **riesgo del municipio** (RN-IND-006) en lugar de "Estratos por riesgo".
- Guarda al salir y al avanzar, como el consolidado del LIRAa (no hay guardado automático).

**Criterios de aceptación** (Alvarães – AM, 1.000 inmuebles, 330 programados):

1. 300 inspeccionados; *Ae. aegypti* 2 en TB y 4 en otros; depósitos A2 3, B 4, D2 2, los demás 0;
   *Ae. albopictus* todo 0. Resultado: IIP 2,0; IB 3,0; ITR A2 = 33,3%, B = 44,4%, D2 = 22,2%;
   pérdida 9,1%; TB 0,7% y otros 1,3%; riesgo **Medio**.
2. Igual al 1, pero con depósitos A2 1, B 2, D2 1 (4 en total, para 6 inmuebles positivos): aparece
   "Aedes aegypti: 6 inmuebles positivos, pero solo 4 recipientes…" y los índices desaparecen.
3. Igual al 1, con *Ae. albopictus* 0 inmuebles y 2 depósitos: aparece "Aedes albopictus: hay 2
   recipientes, pero ningún inmueble positivo."
4. 340 inspeccionados para 330 programados: pérdida vacía.
5. 400 inmuebles (100%): 400 programados.

## F-LIA-004 — Revisión y envío del LIA

- La revisión (pantalla de Revisión, F-JOR-009) muestra para el LIA: tipo y porcentaje, inmuebles
  programados e inspeccionados, IIP e IB de las dos especies, ITR y el riesgo del municipio. No
  muestra estratos por riesgo. La Entrega tiene el botón **"Descargar archivo .lia"**
  ([archivos](arquivos-svs.md) F-ARQ-004).
- **Envío:** el mismo contrato de hoy ([API de envíos](api-envios.md)), con `tipo: "LIA"` y
  `classificacoes_estrato_iip_aegypti: []`. **Ningún campo nuevo:** el riesgo del municipio se deriva
  del `iip_aegypti` (RN-IND-006) por quien lo necesite, y el mapa ya se colorea por el IIP (ADR-0013).
  El backend no cambia: `prepararResumo` lee IIP, IB y criaderos como hoy y, sin clasificaciones, no
  graba `aegypti_baixo/medio/alto`.
- **Envío por tipo:** la app guarda el tipo con el que envió (`enviadoComoTipo`, junto a `enviadoEm`).
  La Entrega por envío solo cuenta si ese tipo es el actual. Si el tipo cambia después de un envío, la
  Entrega dice "Enviado como LIRAa el 28/11; envíe de nuevo como LIA" (el registro anterior sigue en
  el servidor; el propietario o gestor de la organización puede eliminarlo, F-API-003).

**Criterio de aceptación:** enviar el levantamiento del criterio 1 de F-LIA-003 manda `tipo: "LIA"`,
`iip_aegypti: 2`, `ib_aegypti: 3`, clasificaciones vacías y los criaderos A1 a E con las cantidades.

## F-LIA-005 — Levantamientos LIA hechos con un estrato

Los levantamientos LIA anteriores a esta versión tienen los datos de campo en `execucoes`, ligados a
un estrato. Al abrir el consolidado de un LIA que todavía no tiene consolidado propio:

- si hay **exactamente una** ejecución con datos de campo, el formulario abre **completo** con esos
  datos (copia en pantalla; no se graba nada hasta que el usuario guarde);
- si hay **dos o más**, el formulario abre vacío con la nota "Hay datos de campo en 2 estratos de una
  versión anterior. Quedan guardados; ingrese el consolidado del municipio.";
- los estratos y ejecuciones antiguos siguen guardados (F-LIA-002).

Un LIA antiguo ya enviado sigue enviado hasta que el usuario cambie algo; si lo reenvía, el registro
nuevo va sin clasificaciones de estratos.

**Criterio de aceptación:** un LIA con un estrato y datos de campo abre el consolidado completo; salir
sin cambiar nada no graba `consolidadoLIA`.

## Datos y dónde queda cada cosa

- **Levantamiento (app):** `consolidadoLIA?: DadosCampo` (el tipo de la calculadora, los mismos
  campos del formulario), separado de `estratos` y `execucoes`; `enviadoComoTipo?: 'LIRAa' | 'LIA'`.
- **Lectura por el tipo actual:** una función única, `dadosDoTipoAtual(levantamento)`, devuelve
  estratos y ejecuciones (LIRAa) o el consolidado del LIA, ya con la regla de F-LIA-005. Recorrido,
  pantallas, revisión y envío solo leen a través de ella.
- **Calculadora 0.0.6** (ADR-0004):

  ```ts
  export type RiscoIIP = "Baixo" | "Médio" | "Alto";
  export const classificarRiscoIIP = (iip: number | null): RiscoIIP | null;
  // arredonda antes de comparar (RN-GER-002): < 1,0 Baixo; < 4,0 Médio; senão Alto; null → null

  export interface IndicesLIA {
      imoveisProgramados: number; iipAegypti: number; ibAegypti: number;
      iipAlbopictus: number; ibAlbopictus: number; percentualPerda: number | null;
      percentuaisPositivos: { tbAegypti: number; outrosAegypti: number; tbAlbopictus: number; outrosAlbopictus: number };
      criadourosAegypti: CriadouroLevantamento[]; risco: RiscoIIP | null;
  }
  export const calcularIndicesLIA = (dados: DadosCampo, quantidadeImoveis: number):
      { indices: IndicesLIA | null; criticas: string[] };   // indices null quando há crítica

  // em LevantamentoResumo:
  gerarLevantamentoResumoLIA(dados: DadosCampo): LevantamentoResumo;  // classificações vazias
  ```

  - Reutiliza `calcularIIP`, `calcularIB`, `calcularPercentualCriadouroLevantamento`,
    `calcularAmostraLIA` y `criticarDadosCampo`.
  - `classificarEstratosSegundoIIP` y el `ResumoIndicesComponent` pasan a usar `classificarRiscoIIP`
    (hoy los rangos están escritos en los dos lugares).
  - `RelatorioIndice.calcularPercentualPerda` pasa a seguir RN-IND-004 (vacía cuando
    inspeccionados ≥ programados), para los dos tipos.
- **En el LIA, el resumen nunca se arma a partir de `execucoes`**: el consolidado graba
  `gerarLevantamentoResumoLIA(consolidadoLIA)`.
- **Backend:** sin cambios.

## Alternativas consideradas

| Alternativa | Decisión | Motivo |
|---|---|---|
| Un estrato implícito (número reservado) reutilizando `Execucao` | No | La muestra del estrato sigue RN-AMO-001, no RN-TIPO-002; el estrato entra en la clasificación por riesgo; y choca con los estratos guardados en el cambio de tipo |
| Campo nuevo `risco_aegypti` en el envío | No | El riesgo sale del IIP (RN-IND-006); sería una segunda fuente, ausente en los envíos antiguos, y exigiría cambiar backend, esquema y OpenAPI |
| Confirmar el cambio de tipo | No | No se borra nada; la nota en el registro informa sin interrumpir |
| Migrar grabando al abrir | No | Compite con otras grabaciones y se ejecuta de nuevo si el usuario limpia el consolidado; la copia en pantalla no graba nada |
| Guardado automático en el consolidado | No, en esta entrega | El LIRAa tampoco lo tiene; si llega, llega para los dos tipos |

## Riesgos

- **Datos ocultos después del cambio de tipo:** la nota del registro dice qué quedó guardado.
- **Registro antiguo en el servidor tras cambiar de tipo:** la Entrega avisa y el propietario o
  gestor de la organización puede eliminarlo.
- **Consolidado antiguo que pasaba la crítica combinada y falla en la por especie:** el LIA antiguo
  puede volver a "Con pendientes". Es el comportamiento correcto (RN-CON-003); el mensaje dice qué
  revisar.

## Fuera del alcance

- Estadística de los estratos (RN-IND-008).
- Mostrar el riesgo del municipio en el panel de envíos de la organización.

## Plan de implementación (concluido el 2026-11-30)

1. **Calculadora 0.0.6:** `classificarRiscoIIP`, `calcularIndicesLIA`, `gerarLevantamentoResumoLIA`,
   pérdida de RN-IND-004, con los criterios de F-LIA-003 como pruebas. Actualizar la
   [situación de la calculadora](../dominio/situacao-calculadora.md) (RN-TIPO-002, RN-IND-004,
   RN-IND-005). Publicar con autorización del usuario y subir la dependencia en la app.
2. **App, datos:** `consolidadoLIA`, `enviadoComoTipo` y `dadosDoTipoAtual`; el registro deja de
   reescribir los estratos (prerrequisito de F-LIA-002).
3. **App, recorrido:** `calcularJornada` por tipo y por nombre de etapa; navegación del registro y del
   consolidado; guard de ruta de plan y sorteo.
4. **App, registro:** texto de la muestra y notas de datos guardados.
5. **App, consolidado:** modo LIA de la pantalla de registrar y del `ResumoIndicesComponent`; F-LIA-005.
6. **App, revisión y envío:** resumen del LIA, botón del `.lia`, envío como LIA.
7. Actualizar [recorrido](jornada.md): F-JOR-001 a F-JOR-005 (etapas por tipo, "6 etapas" solo en el
   LIRAa), F-JOR-007 (envío por tipo) y la nota de fuera del alcance; esta spec a "Implementada".
