# Funcionalidad: perfil de país (Brasil y América Latina)

- **Estado:** Aprobada el 2026-12-01 (Brasil y Honduras); ampliada el mismo día a los 19 países de
  lengua española y portuguesa de América Latina. Implementados en `liraa-app` (2026-12-01):
  F-PAIS-001, F-PAIS-002, el aviso del F-PAIS-003 en el registro y en la Revisión, y del F-PAIS-004 la parte
  de ocultar el archivo fuera de Brasil (el envío a la organización vale en todos los países, ADR-0018). Concluidos el
  2026-12-03: aviso en el PDF de índices (calculadora 0.0.8), Entrega fuera de Brasil concluida por el PDF,
  pie de página (ver F-PAIS-004) y nombres acentuados de Honduras.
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

1. El registro del levantamiento tiene el campo **País**, antes del municipio, con los 19 países de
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

Brasil usa la lista del IBGE (`estados.json`, 27 UF, 5.570 municipios). Los demás usan el COD-AB
(*Subnational Administrative Boundaries*) de OCHA/HDX, licencia **CC BY-IGO**, que exige citar la
fuente: la app muestra el crédito ("Municipios: OCHA/HDX, a partir de {fonte}") junto a la búsqueda.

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

Elecciones que no son obvias:

- **El Salvador**: desde mayo de 2024 son 44 municipios y 262 distritos (los municipios antiguos). La
  app usa los distritos, que corresponden a las ciudades donde ocurre el trabajo de campo.
- **Uruguay**: el nivel 2 de HDX solo tiene nombres provisionales ("n.a2"); la app usa los 19
  departamentos, que allí son el gobierno local principal (intendencias).
- **Argentina**: HDX no tiene los municipios; el nivel 2 son departamentos/partidos.
- **Perú**: hay distritos homónimos; el agrupamiento muestra "provincia, departamento".
- **República Dominicana**: se quitó el prefijo "Municipio" de los nombres.
- Haití queda fuera mientras la app no hable francés.

**Modelo.** El código del municipio queda en `municipioIBGE` en Brasil y en `municipioCodigo` en los
demás (P-code de HDX: sigla del país + dígitos, ej. `HN0801`, `MX14039`), para no mezclar sistemas de
código. `municipioUF` guarda la sigla de la UF en Brasil y el nombre del agrupamiento en los demás
(ej.: "Francisco Morazán"), que es lo que aparece en los títulos. La búsqueda acepta el código con o
sin la sigla.

**Carga.** La lista de Brasil va en la app; las otras 18 son archivos aparte (0,6 a 90 KB),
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

## Pendientes

- **Licencia de GADM**: Cuba, El Salvador, Nicaragua, Panamá y Uruguay vienen de GADM en HDX. HDX
  los publica como CC BY-IGO, pero los términos de GADM permiten solo uso no comercial y restringen la
  redistribución. Confirmar antes de divulgar la app en esos países, o cambiar por una fuente oficial.
- Nombres acentuados del Perú (fuente oficial: INEI/IGN del Perú).
- Revisión del glosario en español (F-IDI-004) por quien trabaja en vigilancia en esos países.
- Preguntar a quien comentó en la Play Store qué formulario/método usa hoy.
