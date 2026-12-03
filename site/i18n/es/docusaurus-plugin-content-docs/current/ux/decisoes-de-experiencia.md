# Decisiones de experiencia

- **Actualizado el:** 2026-12-02
- **Sustituye:** la crítica de la app de 2024 y el plan de experiencia del 2026-11-28, que guiaron la
  reconstrucción de las pantallas y siguen en el historial del repositorio.
- **Base:** [reglas de negocio](../specs/dominio/regras-negocio.md), materiales del CEVS-RS sobre el
  flujo real del LIRAa/LIA y una prueba con un levantamiento de 44 estratos (2026-11-28).

Este documento registra **cómo se pensó LIRAa App para ser usada, y por qué**. El comportamiento
de cada pantalla está en las [specs](../specs/README.md); las decisiones de arquitectura, en las
[ADR](../adr/README.md).

## Objetivo

El LIRAa debe completarse **rápido, sin error y sin dudas sobre el siguiente paso**, desde el registro del
municipio hasta el archivo `.lira`/`.lia` entregado a la regional.

## Quién lo usa y dónde {#quem-usa-e-onde}

El flujo real del LIRAa tiene cuatro roles, con un formulario en papel en el medio:

| Rol | Qué hace | Dónde y con qué |
|---|---|---|
| **Coordinador municipal** | Registra el levantamiento, arma estratos y barrios, sortea, distribuye las manzanas, transcribe el consolidado, revisa y entrega | En la secretaría, en **notebook o computadora de escritorio**; a veces en tableta |
| **Agente de control de vectores (ACE)** | Visita las manzanas sorteadas y completa el **Boletín de Campo y Laboratorio** en papel | En campo, bajo el sol, **celular** con señal inestable |
| **Laboratorio** | Identifica las larvas de los tubitos | Mesada |
| **Gestor regional o estadual** | Recibe los archivos `.lira`/`.lia` y acompaña a los municipios | Computadora de escritorio |

**Decisión:** quien más usa la app es el coordinador en la computadora. Por eso el objetivo principal es el
**navegador de la PC**, con la app instalable como PWA, y el celular es el caso secundario
([ADR-0011](../adr/0011-pc-como-alvo-principal-pwa.md)). Cada pantalla se diseña primero para pantalla
ancha con teclado y después se adapta al celular, sin convertirse en una versión comprimida. En Android la app es
el mismo sitio, instalado como TWA ([ADR-0017](../adr/0017-android-como-twa.md)).

En la app, los roles de una **organización** (propietario, gestor y agente) dicen quién envía y quién ve los
envíos ([organizaciones](../specs/funcionalidades/organizacoes.md)). No necesitan coincidir con
los roles del flujo de campo: un coordinador suele ser propietario o gestor.

## Principios

1. **Un recorrido, no un formulario.** El levantamiento es una secuencia de etapas con principio, medio y
   fin. La app siempre muestra dónde está la persona y cuál es el siguiente paso
   ([recorrido](../specs/funcionalidades/jornada.md)).
2. **Una cosa por pantalla.** Cada etapa ocupa la pantalla entera; los datos principales no se editan en
   un modal.
3. **El número correcto en el momento correcto.** Muestra, intervalo, IIP, IB y riesgo aparecen **mientras** se
   escribe, no después.
4. **Equivocarse es difícil, corregir es fácil.** Validación en el campo con la regla explicada; nada
   destructivo sin confirmación; nada bloqueante sin motivo.
5. **Fiel al programa oficial.** Mismos términos, mismo orden del boletín, mismo archivo de salida
   ([ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md)). Los desvíos son
   intencionales y están registrados ([ADR-0010](../adr/0010-desvios-intencionais-do-sistema-oficial.md)).
6. **Funciona sin internet, y lo dice.** Todo se guarda en el dispositivo en cada cambio ("Guardado en este
   dispositivo"). La cuenta solo se pide para enviar y para las organizaciones.
7. **PC primero, teclado primero.** Tab y Enter siguen el orden del boletín; el toque en el celular es el
   caso secundario.
8. **Pensado para el volumen real.** Toda lista se diseña para el municipio más grande, no para el
   ejemplo de prueba (sección siguiente).
9. **En el idioma de quien la usa.** Portugués, español e inglés, con cambio al instante
   ([ADR-0015](../adr/0015-idiomas-com-troca-em-tempo-de-execucao.md)), y el país elegido mediante un
   perfil que deja explícito el método usado ([ADR-0016](../adr/0016-perfil-de-pais.md)).

## Volumen real de datos {#volume-real-de-dados}

La prueba con 44 estratos mostró que las primeras pantallas se habían pensado para 1 a 5 registros.
Los órdenes de magnitud que cada pantalla debe soportar sin perder la orientación:

| Registro | Caso común | Peor caso | Dónde aparece |
|---|---|---|---|
| Estratos por levantamiento | 1 a 10 | 300 a 500 (capitales; 8.100 a 12.000 inmuebles por estrato, RN-AMO-008) | Plan de muestreo, barrios y sorteo, consolidado, revisión |
| Barrios por estrato | 1 a 10 | decenas | Barrios y sorteo |
| Manzanas sorteadas por estrato | decenas | cientos | Chips, PDF, compartir |
| Levantamientos en el dispositivo | 4 a 6 por año | decenas a lo largo de los años | Inicio |
| Envíos en el panel de la organización | decenas | miles | Panel de envíos, CSV |

Directrices, detalladas en la [spec de volumen](../specs/funcionalidades/volume.md):

- **Lista y detalle lado a lado, con desplazamientos independientes** en la PC: la lista de estratos se desplaza en
  su propia columna y el detalle queda visible al lado.
- **Acciones y totales siempre a la vista**: los totales del municipio y la barra de navegación no dependen de
  desplazar la lista entera.
- **Búsqueda y filtro** cuando pase de cerca de 10 ítems, por número o nombre y por situación ("Faltan
  datos", "Con alerta", "Sorteo desactualizado").
- **Nada de pestañas para estratos**: a partir de 5, un selector con búsqueda o la lista lateral.
- **Navegación con teclado entre estratos** en el consolidado, que es la pantalla de digitación continua.
- **Acciones en lote** donde el trabajo se repite, como pegar la lista de barrios desde una hoja de cálculo.

## Arquitectura de información

```
Levantamientos (inicio: lista del dispositivo)
└── Levantamiento  ← stepper con la situación de cada etapa
    1. Registro            municipio, período, total de inmuebles → define LIRAa o LIA
    2. Plan de muestreo    estratos y cálculo de la muestra             [solo LIRAa]
    3. Barrios y sorteo    barrios por estrato, sorteo, impresos        [solo LIRAa]
    4. Consolidado         transcripción del boletín, por estrato (o del municipio, en el LIA)
    5. Revisión            índices, riesgo, críticas pendientes
    6. Entrega             archivo .lira/.lia y envío a la organización activa
Organizaciones             crear, invitar, roles, organización activa
Panel de envíos            envíos de la organización (propietario y gestor), filtros, CSV
Ayuda                      artículos en pt, es y en
```

En el **LIA**, las etapas 2 y 3 no existen y el registro ya muestra el porcentaje y los inmuebles
programados (RN-TIPO-002, [flujo del LIA](../specs/funcionalidades/fluxo-lia.md)).

Cada etapa tiene una situación (`No iniciada`, `En curso`, `Concluida`, `Con pendientes`). Una
etapa concluida que depende de otra modificada vuelve a pedir revisión, por ejemplo al cambiar las
manzanas de un barrio después del sorteo.

## Decisiones por pantalla {#decisões-por-tela}

| Pantalla | Decisión | Por qué |
|---|---|---|
| Levantamientos | Tarjeta por levantamiento con el municipio destacado, tipo, período y progreso; botón para continuar desde donde se dejó | Quien vuelve a la app quiere retomar, no buscar |
| Registro | Municipio con búsqueda por nombre; al informar los inmuebles, la app dice al instante si es LIRAa o LIA | El tipo de levantamiento cambia todas las etapas siguientes |
| Plan de muestreo | Solo inmuebles y manzanas se escriben por estrato; el resto aparece calculado al lado | Menos campos, menos error (RN-AMO-003) |
| Barrios y sorteo | Barrios en lista editable, con pegado desde hoja de cálculo; sorteo explícito y **bloqueado** después de hecho; manzanas en chips; impresos y compartir | El orden de los barrios cambia el sorteo continuo (RN-SOR-003); rehacerlo sin querer cambiaría el campo |
| Consolidado | Diseño que refleja el Resumen del Boletín de Campo; campos vacíos (no cero), teclado numérico, Enter avanza; totales calculados; crítica en el campo; IIP, IB y riesgo en vivo | Es la pantalla más usada: transcripción continua del papel |
| Revisión | Índices del municipio destacados, estratos por riesgo con color **y** texto, pendientes con atajo para corregir | Revisar antes de entregar, sin salir a cazar el error |
| Entrega | El archivo `.lira`/`.lia` no depende de inicio de sesión ni de conexión; el envío dice a qué organización va | El archivo es la entrega obligatoria; el envío es para acompañar al equipo |
| Panel de envíos | Abre en el país de la organización; filtros por región, municipio y año; CSV con todos los envíos de los filtros | Los gestores hacen seguimiento y llevan los datos a una hoja de cálculo |

## Sistema visual

- **Padrão Digital de Governo, sin la marca gov.br**, con el aviso "No es un sistema oficial del
  Ministerio de Salud de Brasil" ([ADR-0012](../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md)). Azul
  primario `#1351B4`, tipografía Raleway (alternativa libre a la Rawline del estándar), botones tipo píldora.
- **Tema claro** por defecto, legible al sol.
- **Tipografía:** cuerpo de 16 px, etiquetas de 14 px como mínimo, números de índice grandes.
- **Áreas táctiles** de 48 × 48 px como mínimo; espaciado en múltiplos de 8 px.
- **Etiqueta siempre visible** encima del campo; el placeholder es solo un ejemplo.
- **Riesgo con color, texto e ícono:** Bajo (verde), Medio (amarillo), Alto (rojo).
- **Responsivo:** diseñado primero para 1366 × 768, verificado también en 375 px de ancho.
- **Alertas:** la acción que niega o cancela va primero; nada de "Sí/No"; los botones dicen lo que
  hacen. Mientras una acción se ejecuta, un indicador pequeño ocupa el lugar del botón.

Las lecciones prácticas del estándar aplicadas en el código están en la skill
`liraa-app/.claude/skills/padrao-digital-govbr`.

## Accesibilidad {#acessibilidade}

- WCAG 2.1 AA: contraste de 4,5:1, foco visible, orden de tabulación igual al del boletín.
- Campos y botones de ícono con nombre accesible; mensajes de error asociados al campo.
- Riesgo nunca indicado solo por color.

## Lo que todavía no se validó con usuarios {#o-que-ainda-não-foi-validado-com-usuários}

Las decisiones de arriba vienen de los materiales oficiales y de pruebas hechas por el mantenedor, no de pruebas con
coordinadores. Quedan abiertas:

- ¿Quién digita el consolidado: el coordinador, a partir del resumen del boletín, o cada agente?
- ¿Hay interés en que el agente registre la manzana en el celular, en lugar del papel?
- ¿Qué proporción de municipios hace LIA?
- En otros países, ¿el método y los roles son los mismos ([perfil de país](../specs/funcionalidades/perfil-pais.md))?

Para medir, cuando haya pruebas: tiempo para registrar un levantamiento de 3 estratos y 10 barrios
(meta: menos de 10 min), tiempo para transcribir el consolidado de un estrato (menos de 2 min),
tareas concluidas sin ayuda (5 de 5) y cuestionario SUS (75 o más).
