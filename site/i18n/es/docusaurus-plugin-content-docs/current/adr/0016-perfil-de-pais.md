# ADR-0016: Elegir el país mediante un perfil, manteniendo explícito el método LIRAa

- **Estado:** Aceptada
- **Fecha:** 2026-12-01
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

Un comentario en la Play Store preguntó si la app sirve para Honduras. La app ya habla español e
inglés ([ADR-0015](0015-idiomas-com-troca-em-tempo-de-execucao.md)), pero el resto es brasileño:

- **método**: el LIRAa y el LIA son metodología del Ministerio de Salud de Brasil (muestra por
  estratos, sorteo de manzanas, LIA por debajo de 2.000 inmuebles, recipientes A1 a E, rangos de
  riesgo por el IIP);
- **territorio**: municipios y UF del IBGE;
- **entrega**: archivos `.lira`/`.lia` del programa oficial brasileño;
- **servidor**: el panel de envíos está organizado por municipio del IBGE ([API de envíos](../specs/funcionalidades/api-envios.md)).

La Estrategia de Gestión Integrada de Arbovirus de Honduras 2026 (OPS/SESAL) **no define** índices,
límites de riesgo, método de muestreo ni tipos de recipiente. Afirma que las directrices
vigentes de vigilancia entomológica están desactualizadas y que las unidades de muestreo y los
límites de intervención serán redefinidos (p. 67–68); el modelo nuevo lo propondrá la OPS y
lo ajustará el país (cuadro 18). Es decir: hoy no hay una regla hondureña oficial para implementar.

## Decisión

La app tendrá un **perfil de país**, elegido en el registro del levantamiento, que decide lo que es del
país: división territorial y códigos, archivo de entrega oficial, órgano citado en el pie de página y si el
envío al servidor está disponible. Empezaremos con **Brasil** y **Honduras**.

El **método sigue siendo el LIRAa/LIA brasileño en los dos perfiles**, y la app lo dice con todas las
letras cuando el país no es Brasil ("Método LIRAa — Ministerio de Salud de Brasil"). Las reglas del
método (rangos de riesgo, tipos de recipiente, muestreo) quedan aisladas en la calculadora, listas
para convertirse en parámetros del perfil cuando un país publique las suyas — lo que, para Honduras, depende del
rediseño previsto en la EGI.

## Alternativas consideradas

- **Solo traducir y dejar que el usuario escriba el municipio libremente**: rápido, pero sin códigos oficiales el
  levantamiento no se cruza con ningún dato del país, y ocultar que el método es brasileño puede
  engañar.
- **Implementar ya un "método Honduras"**: no hay norma publicada que seguir; sería inventar
  reglas de salud pública.
- **Esperar la norma hondureña**: deja sin respuesta a quien ya lo pidió, cuando el LIRAa puede ser útil
  como herramienta de apoyo mientras tanto, siempre que esté identificado.

## Consecuencias

- Positivas: quien está en Honduras ya puede usar la app con sus propios municipios; nada cambia
  para Brasil; el perfil es el lugar correcto para las reglas de cada país en el futuro.
- Negativas / costos: lista de departamentos y municipios de Honduras que mantener; el envío al
  servidor queda solo en Brasil hasta que el panel acepte otros países; el glosario (F-IDI-004) necesita
  revisión de alguien de Honduras.
- Riesgos: alguien puede tomar los índices y rangos brasileños como norma hondureña — por eso el
  aviso de método es obligatorio y no puede ocultarse.

## Actualización (2026-12-02)

El perfil cubre 19 países de América Latina (listas COD-AB de OCHA). Con las organizaciones
([ADR-0018](0018-organizacoes-multi-tenant.md)), el envío al servidor vale para todos los países; el
archivo `.lira`/`.lia` sigue solo en Brasil.

## Referencias

- Spec: [perfil de país](../specs/funcionalidades/perfil-pais.md).
- EGI-Arbovírus Honduras 2026: https://www.paho.org/sites/default/files/2026/08/egi-arbovirushonduras2026.pdf
- Manual de LIRAa (Ministerio de Salud de Brasil, 2013).
