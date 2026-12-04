# Funcionalidad: perfil de país (Brasil, América Latina y países de lengua portuguesa)

- **Estado:** Aprobada el 2026-12-01 (Brasil y Honduras); ampliada el mismo día a los 19 países de
  lengua española y portuguesa de América Latina. Implementados en `liraa-app` (2026-12-01):
  F-PAIS-001, F-PAIS-002, el aviso del F-PAIS-003 en el registro y en la Revisión, y del F-PAIS-004 la parte
  de ocultar el archivo fuera de Brasil (el envío a la organización vale en todos los países, ADR-0018). Concluidos el
  2026-12-03: aviso en el PDF de índices (calculadora 0.0.8), Entrega fuera de Brasil concluida por el PDF,
  pie de página (ver F-PAIS-004) y nombres acentuados de Honduras. Ampliada el 2026-12-03 a los países
  de lengua portuguesa: Angola, Cabo Verde, Guinea-Bisáu, Mozambique, Portugal, Santo Tomé y Príncipe y
  Timor Oriental (26 países en total).
- **Base:** [ADR-0016](../../adr/0016-perfil-de-pais.md); [idiomas](idiomas.md) (ADR-0015);
  [jornada](jornada.md); [archivos para la vigilancia](arquivos-svs.md); [API de envíos](api-envios.md).
- **Origen:** comentario en la Play Store preguntando si la app sirve para Honduras.

## Contexto

El método de la app es el LIRAa/LIA del Ministerio de Salud de Brasil. Fuera de Brasil no hay, en
general, un método oficial equivalente que la app pueda seguir; Honduras, por ejemplo, está
rediseñando las directrices de vigilancia entomológica (EGI-Arbovírus 2026, ver ADR-0016). El perfil
de país separa lo que es **del país** (territorio, entrega, órgano) de lo que es **del método**
(cálculos), sin fingir que el método brasileño es norma de otro país.

## F-PAIS-001 — Elección del país

1. El registro del levantamiento tiene el campo **País**, antes del municipio, con los 26 países de
   abajo: Brasil arriba y los demás en orden alfabético del nombre en el idioma activo.
2. Valor inicial: el país del último levantamiento creado en el dispositivo; en el primero, Brasil —
   excepto con la app en español, cuando el campo empieza vacío y es obligatorio (no adivinamos el país).
3. El país queda grabado en el levantamiento (`pais`, código ISO 3166-1 alfa-2: `"BR"`, `"HN"`, `"MX"`…).
   Los levantamientos antiguos, sin el campo, son de Brasil.
4. Cambiar el país de un levantamiento con municipio elegido limpia el municipio (pide confirmación).
   Mientras no llega la confirmación, el municipio elegido sigue mostrándose con su propio código.

**Criterios de aceptación**

1. Un levantamiento antiguo abre como Brasil, sin cambio alguno.
2. Con Honduras elegido, la búsqueda de municipio encuentra "La Ceiba – Atlántida" y no encuentra
   "Alvarães".

## F-PAIS-002 — Territorio

Brasil usa la lista del IBGE (`estados.json`, 27 UF, 5.570 municipios). Portugal usa la CAOP 2025
de la Direção-Geral do Território (licencia CC BY 4.0). Los demás usan el COD-AB (*Subnational
Administrative Boundaries*) de OCHA/HDX, licencia **CC BY-IGO**. Las dos licencias exigen citar la
fuente: la app muestra el crédito ("Municipios: OCHA/HDX, a partir de {fonte}"; en Portugal,
"Municipios: {fonte}") junto a la búsqueda.

| País | Nivel usado | Unidad | Cantidad | Agrupado por | Origen en HDX |
|---|---|---|---|---|---|
| Argentina (AR) | 2 | departamento / partido | 525 | provincia | Instituto Geográfico Nacional |
| Bolivia (BO) | 3 | municipio | 339 | departamento | Ministerio de Desarrollo Rural y Tierras |
| Chile (CL) | 3 | comuna | 345 | región | Biblioteca del Congreso Nacional |
| Colombia (CO) | 2 | municipio | 1.122 | departamento | DANE |
| Costa Rica (CR) | 2 | cantón | 84 | provincia | INEC |
| Cuba (CU) | 2 | municipio | 168 | provincia | **GADM** |
| El Salvador (SV) | 3 | distrito (antiguo municipio) | 266 | departamento | **GADM** |
| Ecuador (EC) | 2 | cantón | 223 | provincia | INEC |
| Guatemala (GT) | 2 | municipio | 342 | departamento | CONRED |
| Honduras (HN) | 2 | municipio | 298 | departamento | SINIT/SEPLAN |
| México (MX) | 2 | municipio | 2.457 | estado | INEGI |
| Nicaragua (NI) | 2 | municipio | 153 | departamento | **GADM** |
| Panamá (PA) | 2 | distrito | 76 | provincia | **GADM** |
| Paraguay (PY) | 2 | distrito | 263 | departamento | INE |
| Perú (PE) | 3 | distrito | 1.873 | provincia, departamento | Instituto Geográfico Nacional |
| República Dominicana (DO) | 3 | municipio | 155 | provincia | Oficina Nacional de Estadística |
| Uruguay (UY) | 1 | departamento | 19 | — | **GADM** |
| Venezuela (VE) | 2 | municipio | 336 | estado | Instituto Nacional de Estadística |
| Angola (AO) | 2 | municipio (división anterior a 2024) | 161 | provincia | **GADM** e INE |
| Cabo Verde (CV) | 1 | concelho | 22 | isla | SALB (Naciones Unidas) |
| Guinea-Bisáu (GW) | 2 | sector | 39 | región | SALB (Naciones Unidas) |
| Mozambique (MZ) | 2 | distrito | 161 | provincia | INE |
| Portugal (PT) | — | concelho (municipio) | 308 | distrito o isla | CAOP 2025, Direção-Geral do Território (fuera de HDX) |
| Santo Tomé y Príncipe (ST) | 1 | distrito | 7 | isla | **GADM** |
| Timor Oriental (TL) | 1 | municipio | 13 | — | OMS |

Elecciones que no son obvias:

- **El Salvador**: desde mayo de 2024 son 44 municipios y 262 distritos (los municipios antiguos). La
  app usa los distritos, que corresponden a las ciudades donde ocurre el trabajo de campo.
- **Uruguay**: el nivel 2 de HDX solo tiene nombres provisionales ("n.a2"); la app usa los 19
  departamentos, que allí son el gobierno local principal (intendencias).
- **Argentina**: HDX no tiene los municipios; el nivel 2 son departamentos/partidos.
- **Perú**: hay distritos homónimos; el agrupamiento muestra "provincia, departamento".
- **República Dominicana**: se quitó el prefijo "Municipio" de los nombres.
- **Angola**: la reforma de 2024 pasó el país a 21 provincias y 326 municipios; HDX todavía tiene la
  división anterior (18 provincias, 161 municipios). Hasta que salga una lista nueva, quien trabaja en
  un municipio nuevo elige el municipio de origen.
- **Cabo Verde**: los 22 concelhos aparecen agrupados por isla (el código de la región es el del país, `CV`).
- **Mozambique**: las capitales provinciales son distritos aparte ("Cidade de Pemba"). La Ciudad de
  Maputo viene en sus 7 distritos municipales (KaMpfumo, Nhlamankulo…), todos encontrados al buscar
  "Maputo".
- **Guinea-Bisáu**: la capital es el "Setor Autónomo de Bissau", encontrado también por "Bissau".
- **Santo Tomé y Príncipe**: los 6 distritos de la isla de Santo Tomé y la Región Autónoma de Príncipe
  (distrito de Pagué), encontrada también por "Pagué" y "Santo António"; Água Grande también por "São Tomé".
- **Timor Oriental**: la lista es de 2020 y no tiene Ataúro, municipio desde 2022; quien trabaja allí
  elige Díli, que la búsqueda también encuentra por "Ataúro". Oecussi también se encuentra por
  "Oé-Cusse" y "Pante Macassar".
- **Portugal**: el código es el DTMN de la CAOP con la sigla (`PT1106` es Lisboa); la región es el
  distrito en el continente y la isla en Azores y Madeira ("Ilha da Madeira (Madeira)").
- Haití queda fuera mientras la app no hable francés.

**Modelo.** El código del municipio queda en `municipioIBGE` en Brasil y en `municipioCodigo` en los
demás (P-code de HDX: sigla del país + dígitos, ej. `HN0801`, `MX14039`), para no mezclar sistemas de
código. `municipioUF` guarda la sigla de la UF en Brasil y el nombre del agrupamiento en los demás
(ej.: "Francisco Morazán"), que es lo que aparece en los títulos. La búsqueda acepta el código con o
sin la sigla.

**Carga.** La lista de Brasil va en la app; las otras 25 son archivos aparte (0,3 a 90 KB),
cargados cuando se elige el país y guardados por el service worker para uso offline.

**Otros nombres.** La búsqueda también encuentra el municipio por nombres conocidos que no son el
oficial: en Honduras, la capital es el municipio "Distrito Central" y se encuentra por "Tegucigalpa"
y "Comayagüela".

**Calidad de los datos (listas generadas el 2026-12-01):**

- Honduras y Perú vienen casi sin tildes. En Honduras, los 18 departamentos se acentuaron a mano y,
  el 2026-12-03, 75 municipios con la lista de Wikipedia en español (Anexo:Municipios de Honduras,
  revisión del 13/03/2026), comparando el nombre sin tildes dentro del departamento; los nombres que
  difieren en algo más que la tilde quedaron como en el HDX (ej.: "Wampusirpi", "San Juan de Flores"). Perú: pendiente.
- Algunas listas son de años anteriores (ej.: Panamá tiene 76 distritos en HDX; hoy son más).
- Cabo Verde, Guinea-Bisáu y parte de Mozambique venían sin tildes; se acentuaron a mano el
  2026-12-03 (ej.: "São Lourenço dos Órgãos", "Bafatá", "Gurúè").
- En Honduras, seis municipios tienen nombres distintos entre capas de HDX (ej.: HN0413 "Nueva
  Arcadia" × "La Entrada"); vale el de la capa de límites.

## F-PAIS-003 — Método y aviso

1. El método es el LIRAa/LIA en todos los perfiles (cálculos de la calculadora, sin cambios).
2. Fuera de Brasil, la pantalla de registro, la Revisión y el PDF de índices muestran el aviso fijo
   **"Método LIRAa — Ministerio de Salud de Brasil. Los índices y los rangos de riesgo siguen la
   norma brasileña."** (traducido). El aviso no se puede cerrar.
3. Las franjas de riesgo (RN-IND-006) y la clasificación de recipientes A1 a E aparecen con la misma
   nota. Cuando un país publique sus reglas, entrarán como parámetros del perfil, por una nueva
   spec.

**Criterio de aceptación:** fuera de Brasil, la Revisión muestra el aviso encima del riesgo del
municipio.

## F-PAIS-004 — Entrega y envío

| | Brasil | Demás países |
|---|---|---|
| Archivo `.lira`/`.lia` | Sí (F-ARQ-004) | **No** — el archivo es del programa oficial brasileño |
| PDF de índices | Sí | Sí, con el aviso de método |
| Envío al servidor | Sí (opcional) | Sí (opcional), a la organización activa ([organizaciones](organizacoes.md)) |
| Pie de página | "No es un sistema oficial del Ministerio de Salud de Brasil ni de otro gobierno." | el mismo |

En el LIRAa, la etapa de Entrega fuera de Brasil ofrece el PDF de índices (con el aviso de método en todas
las páginas) y se concluye al descargarlo; como el archivo, el PDF queda "desactualizado" si los datos
cambian después. El LIA no tiene PDF de índices: fuera de Brasil, su Entrega se concluye por el envío.

**Pie de página (decisión del 2026-12-03):** el pie aparece en las pantallas de lista y de Ayuda, que no
pertenecen a un levantamiento, así que no hay país que citar. Un solo texto, que niega vínculo con
cualquier gobierno, sirve para todos los países y cumple la política de Google Play (app con información
de gobierno).

**Criterio de aceptación:** fuera de Brasil, la Entrega no muestra "Descargar archivo .lia"; muestra
el envío a la organización activa.

## F-PAIS-005 — Fuera del alcance

- Reglas de muestreo, franjas de riesgo o tipos de recipiente propios de otros países.
- Haití y países del Caribe no hispanos.
- Guinea Ecuatorial (el portugués es oficial, pero no de uso corriente) y Macao.

## Pendientes

- **Licencia de GADM**: Cuba, El Salvador, Nicaragua, Panamá, Uruguay, Angola y Santo Tomé y Príncipe
  vienen de GADM en HDX. HDX
  los publica como CC BY-IGO, pero los términos de GADM permiten solo uso no comercial y restringen la
  redistribución. Confirmar antes de divulgar la app en esos países, o cambiar por una fuente oficial.
- Nombres acentuados del Perú (fuente oficial: INEI/IGN del Perú).
- Angola por la división de 2024 y Ataúro en Timor Oriental, cuando haya una lista publicada.
- Revisión del glosario en español (F-IDI-004) por quien trabaja en vigilancia en esos países.
- Preguntar a quien comentó en la Play Store qué formulario/método usa hoy.
