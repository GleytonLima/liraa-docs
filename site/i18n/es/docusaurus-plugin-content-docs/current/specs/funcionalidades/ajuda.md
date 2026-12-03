# Funcionalidad: Ayuda dentro de la app

- **Estado:** Implementada en `liraa-app` el 2026-12-01 (Ayuda dentro de la app, con los principales conceptos y
  enlaces a las páginas oficiales).
- **Base:** [idiomas](idiomas.md) (ADR-0015); [jornada](jornada.md); [flujo del LIA](fluxo-lia.md);
  [perfil de país](perfil-pais.md); reglas en [regras-negocio.md](../dominio/regras-negocio.md).

## Contexto

La app la usan agentes y técnicos de control de vectores, muchas veces en campo y sin internet. Las
specs y ADRs de este repositorio son para quien desarrolla. La Ayuda es otro texto: corto, por
concepto y por tarea, en los tres idiomas de la app, y **dentro de la app**, para funcionar offline
(va en el service worker con el resto de la app). Un sitio aparte (GitHub Pages) no abriría sin red.

## F-AJU-001 — Pantalla de Ayuda

1. Ítem **Ayuda** en el menú lateral, debajo de "Levantamientos", visible con o sin inicio de sesión.
2. La ruta `/ajuda` muestra el índice de los artículos y, a continuación, los artículos, en la misma
   página.
3. La ruta `/ajuda/:artigo` abre la misma pantalla ya en el artículo (para enlaces de otras pantallas
   y para compartir). Artículo inexistente: abre el inicio, sin error.
4. Texto en el idioma activo; cambiar el idioma cambia la Ayuda al instante.
5. Los enlaces externos abren en una pestaña nueva e indican que necesitan internet.

## F-AJU-002 — Artículos

| Id | Asunto |
|---|---|
| `liraa-e-lia` | Qué son el LIRAa y el LIA; cuándo la app usa cada uno (RN-TIPO-001, RN-TIPO-002) |
| `etapas` | Las etapas en la app (6 en el LIRAa, 4 en el LIA), progreso y guardado en el dispositivo |
| `estratos` | Estratos y plan de muestreo (RN-AMO-001, RN-AMO-002, RN-AMO-008) |
| `sorteio` | Barrios y sorteo de manzanas; "No inspeccionar"; impresos (RN-SOR-001 a 004) |
| `consolidado` | Qué digitar en el consolidado; cero y vacío; crítica (RN-CON-001 a 003) |
| `recipientes` | Tipos de recipientes A1 a E (Manual del LIRAa, 2013, ítem 4.6.1) |
| `indices` | IIP, IB, índice por tipo de recipiente, pérdida en la muestra y riesgo (RN-IND-001 a 006) |
| `entrega` | Revisión y entrega: archivo `.lira`/`.lia`, PDF y envío opcional al servidor |
| `organizacoes` | Organizaciones, organización activa, invitaciones y roles ([organizaciones](organizacoes.md)) |
| `dados` | Dónde quedan los datos (en el dispositivo), uso offline y cuidados al cambiar de dispositivo |
| `fora-do-brasil` | Uso en otros países (F-PAIS-003, F-PAIS-004) |
| `excluir-conta` | Eliminar cuenta y datos ([cuenta](conta.md), F-CONTA-002) |
| `documentos` | Documentos oficiales (lista abajo) |

Las franjas de riesgo siguen el Sistema LIRAa/LIA (RN-IND-006); la Ayuda no las atribuye al manual.

## F-AJU-003 — Documentos oficiales

Enlaces verificados el 2026-12-01 (responden 200):

- Manual del LIRAa, Ministerio de Salud, 2013:
  <http://bvsms.saude.gov.br/bvs/publicacoes/manual_liraa_2013.pdf>
- Directrices Nacionales para la Prevención y el Control de las Arbovirosis Urbanas, 2025:
  <https://bvsms.saude.gov.br/bvs/publicacoes/diretrizes_nacionais_arboviroses_urbanas.pdf>
- Sistema LIRAa/LIA (descarga e instrucciones), SES-MG:
  <https://vigilancia.saude.mg.gov.br/index.php/liraa-lia/>
- Dengue y *Aedes aegypti* en el Ministerio de Salud:
  <https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/d/dengue>
- Manual del LIRAa en español (Ministerio de Salud, 2015, copia de la SES-MG):
  <https://www.saude.mg.gov.br/wp-content/uploads/2016/03/levantamiento_rapido_indices_aedes_aegypti_liraa-36b.pdf>
- Dengue en la OPS/OMS, en el idioma activo: `https://www.paho.org/pt/topicos/dengue`,
  `/es/temas/dengue`, `/en/topics/dengue`.

## Criterios de aceptación

1. El menú tiene "Ayuda"; la pantalla abre sin internet después de la primera visita a la app.
2. `/ajuda/recipientes` abre la pantalla en el artículo de los recipientes.
3. En español, los títulos y textos de los artículos están en español, y el enlace de la OPS es el
   de `/es/`.
4. Los tres idiomas tienen los mismos artículos, en el mismo orden (prueba automatizada).

## Fuera del alcance (por ahora)

- Enlace "Ayuda" contextual en cada etapa (puede usar `/ajuda/:artigo` después).
- Búsqueda dentro de la Ayuda.
