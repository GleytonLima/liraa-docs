# ADR-0018: Organizaciones self-service como inquilinos (multi-tenant)

- **Estado:** Aceptada
- **Fecha:** 2026-12-02
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

El servidor se hizo para un solo "propietario": todo envío es de un municipio del IBGE (clave `MUN#<ibge>`) y
cualquier persona del grupo `admin-group` ve y borra los envíos de todo el país. Con el perfil de país
([ADR-0016](0016-perfil-de-pais.md)), la app pasó a atender otros países de América Latina, pero el
envío al servidor quedó solo en Brasil (F-PAIS-004), porque no había cómo separar los datos.

La primera idea fue separar por **territorio** (cada persona con un alcance: país, estado o
municipio, dado por el mantenedor). Tiene un portero: alguien de afuera necesita pedir acceso y esperar.
El objetivo es otro: una secretaría de Colombia (o un curso de capacitación) crea su organización,
se vuelve propietaria al instante e invita al equipo, sin pedirle nada a nadie. Puede tener una organización de
capacitación y otra con los datos reales.

## Decisión

1. El inquilino es la **organización**. Cualquier persona con sesión iniciada crea una y se vuelve **propietaria**. Los envíos
   pertenecen a una organización y solo sus miembros los ven. Dos organizaciones pueden tener envíos del
   mismo municipio sin conflicto: una no ve a la otra.
2. Roles por organización: **propietario** (todo, incluso promover a otros a propietario y borrar la organización),
   **gestor** (panel, borrar envíos, invitar gestores y agentes) y **agente** (solo envía). Una
   organización puede tener varios propietarios y nunca queda sin ninguno.
3. Entrada por **enlace de invitación** con rol y validez, generado por un propietario o gestor y enviado por
   cualquier medio (WhatsApp, correo electrónico). No hay aprobación del mantenedor.
4. Organizaciones, miembros e invitaciones quedan en el propio DynamoDB. Los grupos de Cognito dejan de
   controlar el envío y el panel: no sirven para registro abierto (solo la consola los modifica).
5. El territorio sigue en los envíos, para filtrar y en el mapa: código `BR` + IBGE en Brasil
   (`BR1302603`) y el P-code en los demás países (`HN0801`), con la región (`BR13`, `HN08`) y el país.
   Las claves llevan la organización delante: `ORG#<org>#MUN#<município>`, `ORG#<org>#REG#<região>`,
   `ORG#<org>#ANO#<país>#<ano>` y `ORG#<org>#MAPA#<país>#<ano>`. La tabla y los índices no cambian.
6. Se libera el envío fuera de Brasil (el archivo `.lira`/`.lia` sigue solo en Brasil). Los envíos
   antiguos van a una organización del mantenedor mediante un script de migración.

## Alternativas consideradas

- **Alcance territorial con grupos de Cognito** (primera versión de esta ADR): aísla bien, pero depende
  del mantenedor para cada persona e impide organizaciones de capacitación o paralelas en el mismo
  territorio.
- **Inquilino por país**: no permite más de una organización por país ni capacitación.
- **Aprobación del primer propietario de cada país**: protege contra quien se hace pasar por un órgano, pero no
  hay nada que proteger: una organización solo ve sus propios datos.
- **Invitación por correo electrónico**: exige Amazon SES (habilitación y costo); el enlace lo resuelve sin eso.

## Consecuencias

- Positivas: cualquier secretaría o curso empieza a usarla sin esperar a nadie; los equipos se organizan
  solos; el mantenedor no se vuelve un cuello de botella.
- Negativas / costos: cada solicitud consulta la membresía en DynamoDB; pantallas nuevas (organizaciones,
  invitación); la eliminación de cuenta debe tratar a quien es el único propietario.
- Riesgos: creación masiva de organizaciones (límite de organizaciones por cuenta); un enlace de invitación
  filtrado da entrada hasta que vence o se revoca (validez corta y revocación). No hay "visión
  nacional" entre organizaciones: si algún día el ministerio quiere consolidar, será por adhesión, en una nueva
  decisión.

## Referencias

- Spec: [organizaciones](../specs/funcionalidades/organizacoes.md); [API de envíos](../specs/funcionalidades/api-envios.md);
  [cuenta](../specs/funcionalidades/conta.md).
- [ADR-0007](0007-autenticacao-com-cognito.md), [ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md), [ADR-0016](0016-perfil-de-pais.md).
