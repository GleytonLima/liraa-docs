# ADR-0013: Mapa de riesgo por municipio, sin mapa de manzanas

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

Los gestores regionales, estaduales y federales reciben los resultados del LIRAa de cientos de
municipios y necesitan ver de un vistazo dónde está el riesgo. El dashboard del TCC (2024) tenía un mapa de
calor en MongoDB Charts ([ADR-0006](0006-mongodb-atlas-e-charts.md)).

Se consideraron tres tipos de mapa:

| Mapa | Para quién | Valor | Dato disponible |
|---|---|---|---|
| Riesgo por municipio | Regional, estado, Ministerio | Alto | Sí: malla municipal pública del IBGE, vinculada por el código IBGE que todo envío ya tiene |
| Contorno del propio municipio | Coordinador | Bajo | Sí |
| Manzanas sorteadas | Coordinador y agentes | Alto | **No**: el IBGE no publica manzanas; los municipios las tienen en mapas propios, muchas veces en papel |

## Decisión

1. La app tendrá un **mapa coroplético de riesgo por municipio**, en el área de envíos recibidos
   (usuarios del grupo `admin-group`), coloreado por la clasificación del IIP *aegypti* del último envío
   de cada municipio en el ciclo elegido (RN-IND-006, RN-IND-007), con filtros por UF y ciclo.
2. La base es la **malla municipal del IBGE**, en versión **simplificada**, en **TopoJSON**, servida
   **por UF** y guardada en caché por la PWA, para cargar solo el estado abierto y funcionar offline.
3. **No** habrá mapa de manzanas ni de barrios. Sortear, distribuir y registrar manzanas
   se sigue haciendo por número, como en el Sistema LIRAa/LIA.
4. **No** habrá mapa en el flujo del coordinador (registro, plan, sorteo, consolidado).

## Alternativas consideradas

- **Mapa de manzanas** (dibujadas en la app, provenientes de OpenStreetMap o de la API de Conta Ovos) —
  el más útil para el campo, pero exige datos que los municipios no tienen digitalizados y aumenta mucho el
  alcance. Fuera del alcance; reevaluar solo con nueva ADR.
- **Seguir en MongoDB Charts** — queda fuera de la app, sin los filtros y el patrón visual de la app, y
  depende de que el clúster Atlas esté activo.
- **Mapa de todo Brasil de una vez** — archivo más grande de lo necesario; quien consulta casi siempre
  mira un estado.

## Consecuencias

- El mapa es legible sin color: cada municipio tiene etiqueta o sugerencia con nombre, IIP y riesgo, y hay una
  tabla equivalente al lado (accesibilidad, [decisiones de experiencia](../ux/decisoes-de-experiencia.md#acessibilidade)).
- Los municipios sin envío en el ciclo aparecen en gris, con la leyenda "sin envío".
- Antes de implementar: elegir la fuente de la malla (archivos del IBGE o la API de mallas del IBGE),
  medir el tamaño por UF después de simplificar y registrar la licencia y la atribución en la pantalla.
- Si algún día se usa OpenStreetMap como fondo, es obligatorio mostrar el crédito.

## Actualización (2026-12-02)

El mapa queda en el panel de la organización activa, visible para propietarios y gestores, con filtros por país,
región y ciclo ([ADR-0018](0018-organizacoes-multi-tenant.md)). Aún no implementado.

## Actualización (2026-12-03): implementado

Implementado en `liraa-app` como pestaña **Panel** de la pantalla de envíos
([panel de riesgo](../specs/funcionalidades/painel-de-risco.md), F-PNL-004). Decisiones del punto
"Antes de implementar":

- **Fuente de la malla:** API de mallas v3 del IBGE, calidad mínima, TopoJSON por UF, guardada en
  la app en `assets/malhas/<UF>.json` (27 archivos, 5.570 municipios, 1,4 MB en total; el mayor, MG,
  tiene 200 KB). La PWA guarda cada archivo la primera vez que se abre.
- **Dibujo:** SVG hecho en la app, sin biblioteca de mapas (proyección equirrectangular corregida
  por la latitud media, suficiente para un estado).
- **Atribución:** "Malla municipal: IBGE" debajo del mapa. Dato público del IBGE.
- **Ciclo:** mes del inicio del período. Fuera de Brasil, por ahora, solo la tabla.

## Referencias

- [ADR-0008](0008-complementar-conta-ovos-e-sistema-oficial.md), [ADR-0012](0012-padrao-digital-de-governo-sem-marca-govbr.md)
- IBGE — Malhas territoriais (malha municipal).
