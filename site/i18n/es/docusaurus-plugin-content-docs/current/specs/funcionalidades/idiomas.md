# Funcionalidad: idiomas (portugués, español e inglés)

- **Estado:** Implementada (2026-12-01) en `liraa-app` y en la calculadora 0.0.7, publicada en npm el
  2026-12-01. Glosario (F-IDI-004) pendiente de revisión.
- **Base:** [ADR-0015](../../adr/0015-idiomas-com-troca-em-tempo-de-execucao.md);
  [ADR-0003](../../adr/0003-app-ionic-angular-offline-first.md) (offline);
  [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (mensajes en la calculadora).

## F-IDI-001 — Elección del idioma

La app habla **portugués (pt-BR)**, **español (es)** e **inglés (en)**.

1. En la primera apertura, la app usa el idioma del navegador: empieza con `es` → español; empieza
   con `en` → inglés; cualquier otro → portugués.
2. El menú lateral tiene el selector **Idioma**, con cada opción escrita en su propio idioma
   ("Português", "Español", "English"). El cambio vale al instante, sin recargar y sin internet, y
   queda guardado en el dispositivo.
3. El atributo `lang` de la página acompaña al idioma (`pt-BR`, `es`, `en`), para lectores de
   pantalla.

**Criterios de aceptación**

1. Con el navegador en español y nada guardado, la lista abre con "Levantamientos".
2. Cambiar a English en el menú cambia la pantalla abierta al instante; al recargar, sigue en inglés.
3. Sin internet, el cambio de idioma funciona.

## F-IDI-002 — Qué se traduce

| Parte | ¿Se traduce? | Dónde está la traducción |
|---|---|---|
| Pantallas, botones, avisos, alertas, modales | Sí | `liraa-app/src/app/i18n/textos/<área>.ts` |
| Críticas y alertas de la calculadora | Sí | `liraa-calculadora-typescript` (parámetro `idioma`) |
| PDF de índices | Sí | `liraa-calculadora-typescript` (`gerarRelatorioExecucao`) |
| Impresos del sorteo | Sí | `liraa-app` (`impressos-sorteio.ts`, [F-IMP-004](impressos-do-sorteio.md)) |
| Contenido de los archivos `.lira` / `.lia` | **No** | Formato del programa oficial ([arquivos-svs](arquivos-svs.md)) |
| Nombres de municipios, UF, barrios digitados | No | Datos |
| Envío al servidor (`LevantamentoResumo`) | No | Campos y valores del contrato de la API |

**Criterios de aceptación**

1. En inglés, el consolidado de un LIA sin inspeccionados muestra "Enter the number of
   properties inspected." (crítica que viene de la calculadora).
2. En cualquier idioma, el `.lia` descargado es idéntico, byte a byte, al generado en portugués.
3. Los tres archivos de traducción tienen las mismas claves (prueba automatizada).

## F-IDI-003 — Números y fechas

Números y fechas siguen el idioma activo: `pt-BR` y `es` usan coma decimal (`2,0`); `en` usa punto
(`2.0`). Fechas: `02/11/2026` en `pt-BR` y `es`, `11/02/2026` en `en`. Lo que se graba (ISO
`2026-11-02`, números) no cambia.

## F-IDI-004 — Glosario

Términos técnicos según la terminología usual de la OPS/OMS. **Certeza: probable** — revisar con
quien trabaja en vigilancia entomológica en países de lengua española e inglesa antes de divulgar.

| Português | Español | English |
|---|---|---|
| LIRAa (Levantamento Rápido de Índices para *Aedes aegypti*) | LIRAa (Levantamiento Rápido de Índices para *Aedes aegypti*) | LIRAa (Rapid Survey of *Aedes aegypti* Indices) |
| LIA (Levantamento de Índice Amostral) | LIA (Levantamiento de Índices por Muestreo) | LIA (Sample Index Survey) |
| Levantamento | Levantamiento | Survey |
| IIP — Índice de Infestação Predial | IV — Índice de Vivienda | HI — House Index |
| IB — Índice de Breteau | IB — Índice de Breteau | BI — Breteau Index |
| ITR — Índice por Tipo de Recipiente | ITR — Índice por Tipo de Recipiente | CTI — Container Type Index |
| Cadastro (etapa) | Registro | Registration |
| Estrato | Estrato | Stratum (pl. strata) |
| Bairro | Barrio | Neighborhood |
| Quarteirão | Manzana | Block |
| Imóvel | Inmueble | Property |
| Imóveis inspecionados | Inmuebles inspeccionados | Properties inspected |
| Terreno baldio | Terreno baldío | Vacant lot |
| Recipiente | Recipiente | Container |
| Pontos estratégicos | Puntos estratégicos | Strategic points |
| Plano amostral | Plan de muestreo | Sampling plan |
| Sorteio | Sorteo | Random draw |
| Consolidado | Consolidado | Summary |
| Perda (na amostra) | Pérdida (en la muestra) | Loss (in the sample) |
| Risco Baixo / Médio / Alto | Riesgo Bajo / Medio / Alto | Low / Medium / High risk |
| Revisão | Revisión | Review |
| Entrega | Entrega | Delivery |
| Vigilância estadual | Vigilancia estatal | State surveillance |

Las siglas cambian con el idioma (IIP → IV → HI), pero el valor es el mismo cálculo (RN-IND-001).
