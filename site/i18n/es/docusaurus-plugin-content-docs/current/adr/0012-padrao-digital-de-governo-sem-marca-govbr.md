# ADR-0012: Seguir el Padrão Digital de Governo, sin usar la marca gov.br

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

La app puede ser usada por secretarías de salud de todo el país. Los usuarios principales (coordinadores
municipales, ver [ADR-0011](0011-pc-como-alvo-principal-pwa.md)) ya usan sistemas públicos con el
**Padrão Digital de Governo** (Design System gov.br), mantenido por la Secretaría de Gobierno Digital.
El estándar trae tipografía (Rawline), colores, espaciados y componentes pensados para la accesibilidad
en servicios públicos. En la presentación de la versión 4.0, la Secretaría de Gobierno Digital mencionó la
posibilidad de adopción por estados y municipios.

Al mismo tiempo:

- el *Manual da marca gov.br* prohíbe crear marcas de la familia gov.br sin autorización de la Secretaría de
  Gobierno Digital;
- la Portaria SECOM-MCOM nº 7.508/2022 regula el estándar para órganos y entidades del Ejecutivo
  federal;
- LIRAa App **no es** un sistema oficial del Ministerio de Salud. Usar la marca, la barra gov.br
  o la apariencia de servicio federal llevaría al usuario a creer que lo es, en un sistema que genera datos
  entregados a las secretarías estaduales.

## Decisión

1. La app adopta las **bases visuales del Padrão Digital de Governo**: tipografía, paleta, espaciados,
   radios, estados de foco y patrones de componentes (botones, campos, mensajes), aplicados como tema
   de los componentes Ionic mediante variables CSS.
2. La app **no usa** la marca gov.br, la barra gov.br, escudos, ni el nombre o la identidad del
   Ministerio de Salud. Mantiene nombre y símbolo propios ("LIRAa").
3. La app informa en el pie de página y en la ayuda que **no es un sistema oficial** del Ministerio de Salud.
4. La marca gov.br y la identidad de un órgano solo entran si un órgano público adopta la app
   oficialmente, con nueva ADR y autorización de quien tiene derecho.
5. Antes de incluir paquetes de código del design system (CSS o componentes), verificar la licencia.

## Alternativas consideradas

- **Identidad visual propia** (primera versión de los prototipos) — funciona, pero es menos familiar
  para los servidores públicos y exige construir desde cero lo que el estándar ya resuelve.
- **Estándar completo con marca gov.br** — prohibido sin autorización y engañoso para una app no oficial.
- **Cambiar los componentes Ionic por los componentes oficiales del design system** — dos kits de
  componentes en la misma app aumentan el costo; reevaluar componente por componente después del tema.

## Consecuencias

- El tema queda en un único archivo de variables en `liraa-app`; cambiar de identidad en el futuro es barato.
- La fuente Rawline debe ser servida por la propia app (PWA offline). En los prototipos se usó
  Raleway con números alineados, que es la base de Rawline.
- El aviso de "no oficial" pasa a ser requisito de interfaz.
- Los prototipos tienen dos versiones para comparar: identidad propia y Padrão Digital.

## Referencias

- Padrões digitais — https://www.gov.br/governodigital/pt-br/padroes-digitais
- Manual da marca gov.br — https://www.gov.br/governodigital/pt-br/legislacao/gov-br/govbr-manualmarca.pdf
- Design System 4.0 (Serpro) — https://www.serpro.gov.br/menu/noticias/noticias-2024/design-system-4.0
- [ux/decisoes-de-experiencia.md](../ux/decisoes-de-experiencia.md)
