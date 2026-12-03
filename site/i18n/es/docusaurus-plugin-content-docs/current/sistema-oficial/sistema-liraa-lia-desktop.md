# Estudio del Sistema LIRAa/LIA oficial

Análisis **estático** del programa oficial, hecho el 2026-11-28 para servir de referencia de las reglas
de LIRAa App ([ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md)). El programa
**no se ejecutó**. Las reglas resultantes están en
[specs/dominio/regras-negocio.md](../specs/dominio/regras-negocio.md).

## Versión analizada

| Ítem | Valor |
|---|---|
| Paquete | "LIRAa-LIA Municípios", distribuido por la SES-MG en <https://vigilancia.saude.mg.gov.br/index.php/liraa-lia/> |
| Archivo descargado | zip de 7.972.091 bytes, SHA-256 `89f01c6e96497fcf56a76824e626b0950e96a34654027374ed2f95869fdbf7ce` |
| Fecha de los archivos | 2020-12-02 |
| Contenido | `LIRAa-LIA-Municipios-SETUP.exe`, `LIRAaMunicipios.mdb`, `LIRAaMunicipios.xlsx` |

El ejecutable y la base de datos **no** se versionan en este repositorio.

## Arquitectura del programa

- **Instalador:** Clickteam Install Creator. La carga útil son tres flujos bzip2:
  1. metadatos del instalador;
  2. el programa, un ejecutable **Delphi (VCL)** de 50 MB, 32 bits;
  3. la base de datos **Access (Jet 4)** `LIRAa-LIA-Municipios.mdb`, versión más nueva que el `.mdb` suelto en el zip.
- **Acceso a datos:** ADO, `Provider=Microsoft.Jet.OLEDB.4.0`. Cada pantalla usa `TADOTable`/`TADOQuery`.
- **Pantallas (formularios):** `TFormPrincipal`, `TFormCadastro`, `TFormDadosGerais` (plan de muestreo,
  definición de manzanas, necesidades y consolidado del LIRAa), `TFormLIA`, `TFormSVS`
  (generación del archivo), `TFormEstatistica`, `TFormGraficos`, `TFormCalcNecessidades`,
  `TFormVisualizarBairros`, además de pantallas de informe (Rave Reports).

### Tablas de la base de datos

| Tabla | Uso |
|---|---|
| `Cadastro` | Código IBGE, municipio, UF, total de inmuebles, período (texto libre), año |
| `PlanoAmostral` | Por estrato: inmuebles, tamaño de la muestra, manzanas, estimación de inmuebles/manzana, manzanas de la muestra, % muestreado, intervalo, manzana inicial |
| `DefinicaoQuart` | Por barrio: estrato, ítem, barrio, manzanas, observación, total sorteado, manzanas a trabajar |
| `Consolidado` / `TotaisDoConsolidado` | Entrada de campo del LIRAa por estrato y sumas |
| `Indices` / `PercentuaisCriadouros` | Índices por estrato y % municipal de criaderos |
| `LIAConsolidado` / `LIAIndices` | Equivalentes para el LIA (sin estrato) |
| `SVS` | Exactamente las columnas del archivo `.lira` |
| `Necessidades` | Planificación de recursos |
| `EstadosDoBrasil` / `MunicípiosDoBrasil` | 27 UF y 5.569 municipios con código IBGE |

Los índices se graban como texto formateado (`Format('%.1f')`) en campos Double: **todo índice
queda redondeado a 1 decimal en la base de datos**, y las comparaciones siguientes (riesgo, filtros SQL) usan
el valor redondeado.

## Método

1. Extracción de los flujos bzip2 del instalador.
2. Lectura del `.mdb` con `access-parser` (Python).
3. Conversión de los formularios (recursos `RCDATA` en el formato binario `TPF0`) a texto.
4. Localización de los eventos mediante las *method tables* de Delphi (nombre → dirección) y de los campos mediante la
   *field table* RTTI (offset → componente).
5. Desensamblado de las rutinas con `capstone`, anotando strings, constantes `extended` y llamadas de la RTL
   (`Format`, `StrToInt`, `StrToFloat`, `Random`, `Randomize`, `Int`, `InputBox`, `ShowMessage`).

Las herramientas fueron scripts descartables. Para repetir el análisis en una versión nueva del programa, los
pasos de arriba bastan.

## Rutinas analizadas

| Rutina (evento) | Dirección | Reglas |
|---|---|---|
| `TFormCadastro.DBEditTotalImvMunExit` | `0x6d4368` | RN-TIPO-001, RN-TIPO-002 |
| `TFormDadosGerais.DBEditNumImvEstratoExit` | `0x6c5d10` | RN-AMO-001 |
| `TFormDadosGerais.DBEditNumQuartEstratoExit` | `0x6c5ef0` | RN-AMO-002 a RN-AMO-006, RN-SOR-001, RN-SOR-002 |
| `TFormDadosGerais.DBEditQuartInicialChange` | `0x6c6bd8` | RN-SOR-003 |
| `TFormDadosGerais.SpBtnCalculoQuartClick` | `0x6c6f38` | RN-SOR-003 a RN-SOR-005 |
| `TFormDadosGerais.SpBtnPlanAmostralNovoClick` | `0x6c8ba0` | RN-AMO-007 |
| `TFormDadosGerais.SpBtnCalculoConsolidadoClick` | `0x6c95c4` | RN-CON-001, RN-CON-002, RN-IND-001 a RN-IND-005 |
| `TFormDadosGerais.SpeedButton29Click` ("Gerar dados para SVS") | `0x6cdb90` | RN-IND-006, RN-IND-007, RN-ARQ-001 |
| `TFormDadosGerais.SpeedButton26Click` (Estadísticas) | `0x6cb274` | RN-IND-008 |
| `TFormSVS.SpeedButton1Click` | `0x6c11a4` | RN-ARQ-001 a RN-ARQ-003 |
| `TFormLIA.Button4Click` ("Calcular") | `0x6d18d4` | RN-CON-003, RN-IND-001 a RN-IND-005 |
| `TFormLIA.TabSheet2Show` | `0x6d39e8` | RN-IND-006 |
| `TFormLIA.Button7Click` | `0x6d2f80` | RN-ARQ-004 |
| `TFormCalcNecessidades` (eventos de cálculo) | — | RN-NEC-001 a RN-NEC-003 |

### Rutinas de la RTL identificadas

| Dirección | Rutina |
|---|---|
| `0x520844` / `0x5208d8` | `TControl.GetText` / `SetText` |
| `0x41f964` / `0x422070` | `StrToInt` / `StrToFloat` |
| `0x420c24` | `Format` |
| `0x421e1c` | `FloatToStr` |
| `0x404abc` / `0x404ae4` | `Randomize` / `Random(n)` (LCG, multiplicador `0x08088405`) |
| `0x404b58` | `Int` (truncamiento) |
| `0x404bf4` / `0x404bb4` | `Ln` / `Exp` |
| `0x4f0524` / `0x4efc04` | `InputBox` / `ShowMessage` |

## Reglas refinadas desde la versión de 2024

En 2024 las reglas se dedujeron observando la pantalla del programa. Con el análisis del código, cuatro
de ellas quedaron más precisas:

| Regla | Cómo se dedujo en 2024 | Cómo lo hace el programa |
|---|---|---|
| Dos primeras líneas del `.lira` | Identificador y cantidad de líneas en el archivo | `ColCount` (siempre `1`) y `RowCount` (siempre `30`) de la grilla usada para armar el archivo |
| Sorteo de manzanas | Recomienza en cada barrio | **Continuo entre los barrios** del mismo estrato |
| Inmuebles por manzana | Redondeado al entero más cercano | **Redondeado hacia arriba** |
| Manzana inicial | Número decimal | **Entero** entre 1 y el intervalo de muestreo |

## Comportamientos del programa oficial que parecen errores

Decididos en la [ADR-0010](../adr/0010-desvios-intencionais-do-sistema-oficial.md): la app no los
reproduce, excepto el recálculo de barrio (*probable*), todavía sin decisión. Ver también la
[ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md).

| Comportamiento | Dónde |
|---|---|
| Un barrio con "No inspeccionar" no traslada el inicio del sorteo, y el barrio siguiente reutiliza el mismo inicio | `SpBtnCalculoQuartClick` |
| El recálculo de un barrio ya completado no trunca las posiciones ni actualiza el inicio del barrio siguiente (*probable*) | `0x6c740a` |
| La manzana inicial `Random(k) + Random(2)` no es uniforme | `DBEditNumQuartEstratoExit` |
| Porcentaje de estratos por rango formateado con `'%1f'` (2 decimales), probable error de tipeo de `'%.1f'` | `SpeedButton29Click` |
| Pérdida en el LIA sin protección: negativa si inspeccionados > programados, división por cero si programados = 0 | `TFormLIA.Button4Click` |
| Los técnicos de laboratorio dividen por "días" dos veces (*probable*) | `TFormCalcNecessidades` |
| La validación del estrato solo avisa cuando el total sorteado supera lo previsto, nunca cuando queda por debajo | `SpBtnCalculoQuartClick` |
