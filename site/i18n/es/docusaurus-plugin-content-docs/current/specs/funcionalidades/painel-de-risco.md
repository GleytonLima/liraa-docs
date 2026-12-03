# Funcionalidad: panel de riesgo de los envíos

- **Estado:** Aprobada e implementada en `liraa-app` el 2026-12-03.
- **Base:** [organizaciones](organizacoes.md) (F-ORG-005, F-ORG-008); [API de envíos](api-envios.md);
  [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (mapa de riesgo);
  [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md); RN-IND-006 y RN-IND-007.

## Contexto

En la pantalla de envíos, el dueño y el gestor de la organización ven una lista de tarjetas, una por
envío. Con decenas de municipios, la lista no responde lo que importa: **dónde está el riesgo ahora**
y **si está mejorando**. El panel lo responde en la misma pantalla, con los mismos filtros, sin ruta
nueva en el servidor: la app busca los envíos como en el CSV (F-ORG-008) y calcula en el dispositivo.

## F-PNL-001 — Pestañas "Envíos" y "Panel"

1. Debajo de los filtros (país, estado o región, municipio, año), dos pestañas: **Envíos** (la
   lista actual) y **Panel**. Los filtros valen para las dos.
2. Al abrir el Panel, la app busca **todos** los envíos de los filtros (de 100 en 100, hasta 5.000,
   como en el CSV), con el indicador de carga estándar. Cambiar un filtro con el Panel abierto busca
   de nuevo.
3. Falla: aviso con "Intentar de nuevo". Sin envíos: el mismo aviso de lista vacía.

## F-PNL-002 — Ciclo y último envío por municipio

1. **Ciclo** es el mes del inicio del período (`periodo_inicio`). Un campo "Ciclo" lista los ciclos
   de los envíos cargados, del más reciente al más antiguo; empieza en el más reciente.
2. En el ciclo vale el **último envío de cada municipio** (mayor fecha de recepción). Los envíos
   repetidos no cuentan dos veces.
3. El riesgo del municipio es la franja del IIP *aegypti* municipal (RN-IND-006, RN-IND-007), con la
   función `classificarRiscoIIP` de la calculadora. Un envío sin IIP queda "sin IIP".

## F-PNL-003 — Riesgo en el ciclo

1. Conteo de municipios por riesgo: **Alto**, **Medio**, **Bajo** (y "sin IIP", si hay), cada uno
   con el color, el nombre de la franja y el número.
2. Tabla de los municipios del ciclo, del mayor IIP al menor: municipio, UF, período, IIP, IB y el
   riesgo como etiqueta (texto + color). Es la forma accesible del mapa.

## F-PNL-004 — Mapa del estado (solo Brasil, por ahora)

1. Con un **estado** elegido, el mapa muestra sus municipios coloreados por el riesgo del ciclo; el
   municipio sin envío en el ciclo, en gris ("sin envío").
2. Al pasar el mouse sobre un municipio se ven el nombre, el IIP y el riesgo. La leyenda trae las
   franjas y cuántos municipios hay en cada una.
3. Con "Todos" los estados, el lugar del mapa pide elegir un estado. Fuera de Brasil, dice que el
   mapa por ahora es solo de Brasil (la tabla sigue).
4. Malla: **malla municipal del IBGE** (API de mallas v3, calidad mínima, TopoJSON), un archivo por
   UF en `assets/malhas/<UF>.json`, guardado por la PWA la primera vez que se abre. Crédito en
   pantalla: "Malla municipal: IBGE".

## F-PNL-005 — Evolución del IIP

1. Con un **municipio** elegido: línea del IIP en cada ciclo del año, con las franjas de riesgo al
   fondo (límites 1,0 y 4,0).
2. Sin municipio: barras apiladas por ciclo con cuántos municipios quedaron en cada riesgo.
3. Una tabla con los mismos números queda justo debajo, plegada ("Ver tabla").

## F-PNL-006 — Recipientes

Barras horizontales con la parte de cada tipo de recipiente (A1, A2, B, C, D1, D2, E) entre los
recipientes positivos para *Ae. aegypti*, sumados en los envíos del ciclo (último por municipio).
Cada barra tiene el nombre del tipo, el porcentaje y la cantidad.

## Reglas de lectura

- Colores del riesgo: verde (Bajo), ámbar (Medio), rojo (Alto), gris claro (sin envío). El color
  nunca va solo: siempre con el nombre de la franja, en la leyenda, en la sugerencia y en la tabla.
- Números en el formato del idioma (coma o punto decimal), con 1 decimal.
- Pantallas de 375 px: todo en una columna, sin desplazamiento lateral; la tabla se vuelve bloques.

## Criterios de aceptación

1. Dos envíos del mismo municipio en el mismo ciclo cuentan una vez, por el más reciente.
2. IIP 0,9 es Bajo, 1,0 es Medio y 4,0 es Alto.
3. Con un estado elegido, todo municipio del estado aparece en el mapa; los sin envío, en gris.
4. La suma del conteo por riesgo es el número de filas de la tabla.
