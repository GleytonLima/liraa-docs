# ADR-0014: Cambiar MongoDB Atlas por Amazon DynamoDB

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva
- **Sustituye:** [ADR-0006](0006-mongodb-atlas-e-charts.md) (MongoDB Atlas y MongoDB Charts)

## Contexto

Los envíos del LIRAa están en un clúster gratuito de MongoDB Atlas ([ADR-0006](0006-mongodb-atlas-e-charts.md)).
Atlas **pausa el clúster gratuito después de 30 días sin actividad** (documentación actual; páginas
antiguas hablaban de 60). Pausado, no lee ni graba, y solo vuelve cuando alguien lo reanuda en el panel
de Atlas: una conexión por el driver no basta. Esto ocurrió en 2026 y dejó el backend fuera de servicio.
Un sistema que cada municipio usa pocas veces al año va a quedar parado por más de 30 días con
frecuencia.

Atlas se eligió por **MongoDB Charts**, que generaba los dashboards leyendo el mismo
clúster. La [ADR-0013](0013-mapa-de-risco-por-municipio.md) ya lleva el mapa de riesgo dentro de la
app, lo que quita el principal motivo para depender de Atlas.

El uso de la base de datos por el backend es pequeño (`liraa-backend-serverless/lambda/adapters/database-adapter.js`):

- **grabar** cada envío validado, con un resumen (índices, clasificaciones, criaderos, punto del
  municipio), en la Lambda de procesamiento;
- **listar** para el área administrativa, filtrando por UF, código IBGE y período, ordenando por el
  período, con página (`skip`/`limit`) y total;
- **borrar** un envío por el id.

El volumen también es pequeño: cada envío es agregado y tiene pocos KB. Incluso con los 5.570 municipios
enviando 6 ciclos por año, son cerca de 33 mil ítems y menos de 100 MB por año.

El resto del backend ya está en AWS (API Gateway, Lambdas, SNS, SQS, Cognito), descrito en Terraform
([ADR-0005](0005-backend-serverless-na-aws.md)). Hoy las Lambdas guardan usuario y contraseña de Atlas
en variables de entorno, y usan el runtime `nodejs14.x`, que AWS ya descontinuó.

## Decisión

Grabaremos los envíos en una tabla de **Amazon DynamoDB** creada por el Terraform de
`liraa-backend-serverless`, con acceso mediante los permisos IAM de las Lambdas, y dejaremos de usar
MongoDB Atlas y MongoDB Charts. Los dashboards y el mapa pasan a ser pantallas de la app
([ADR-0013](0013-mapa-de-risco-por-municipio.md)), alimentadas por la API.

### Modelo de la tabla `liraa-levantamentos`

Una sola tabla, con claves diseñadas a partir de las consultas de arriba:

| Ítem | PK | SK | Uso |
|---|---|---|---|
| Envío | `MUN#<ibge>` | `ENVIO#<periodo_inicio>#<id>` | El envío completo y el resumen; lista los envíos de un municipio |
| Resumen actual del ciclo | `MAPA#<ano>` | `<ibge>` | El resumen del envío más reciente de cada municipio en el año, sobrescrito en cada envío; alimenta el mapa y los dashboards con una consulta |

Índices secundarios globales (GSI) en el ítem de envío:

| Índice | PK | SK | Uso |
|---|---|---|---|
| `por-uf` | `UF#<uf>` | `<periodo_inicio>#<ibge>` | Lista por UF, con intervalo de período y orden |
| `por-ano` | `ANO#<ano de periodo_inicio>` | `<periodo_inicio>#<ibge>` | Lista general por año, con intervalo de período y orden |

- **Id del envío:** generado en el procesamiento; la API de eliminación recibe la clave del ítem (PK y SK
  codificadas), sin necesidad de búsqueda.
- **Capacidad:** modo aprovisionado con poca capacidad (por ejemplo, 5 de lectura y 5 de escritura
  en la tabla y en los índices), dentro de la capa gratuita permanente (25 GB, 25 unidades de lectura y
  25 de escritura). El modo bajo demanda costaría centavos con este volumen, pero no tiene las solicitudes
  gratuitas.

## Alternativas consideradas

- **Seguir en Atlas, con una Lambda programada que acceda a la base cada semana** — evita la pausa
  con un cambio mínimo, pero mantiene la contraseña en las Lambdas, el límite de 512 MB de la capa gratuita, un
  servicio fuera de AWS creado a mano y una regla de pausa que el proveedor ya cambió una vez.
- **Atlas pago (capa Flex o dedicada)** — no se pausa, pero crea un costo fijo mensual para un proyecto
  sin presupuesto.
- **Amazon RDS / Aurora Serverless (PostgreSQL)** — consultas libres, pero RDS no tiene capa
  gratuita permanente y Aurora Serverless cobra por la capacidad mínima; vuelve al modelo de 2022 que
  la [ADR-0005](0005-backend-serverless-na-aws.md) abandonó.
- **Grabar los envíos como archivos JSON en S3** — barato y sin pausa, pero el listado con filtros
  exigiría un índice propio o Athena, más piezas que una tabla.

## Consecuencias

- **Positivas:**
  - El backend ya no queda fuera de servicio por inactividad.
  - Todo en la misma cuenta de AWS y en el mismo Terraform; sin registro manual en Atlas.
  - Sin contraseña de base de datos en las Lambdas: el acceso es por el permiso IAM de cada función.
  - 25 GB gratis sin plazo, contra 512 MB de Atlas gratuito.
- **Negativas / costos:**
  - **Consultas fijas:** solo valen las consultas previstas en las claves. Un filtro nuevo pide un índice
    nuevo o una lectura mayor.
  - **Sin `skip` ni total barato:** la lista del área administrativa
    (`liraa-app/src/app/levantamento/listar-admin.page.ts`) pasa de páginas numeradas a
    "Cargar más", con el cursor que devuelve DynamoDB. El total, si se mantiene, es un conteo
    que lee los ítems del filtro.
  - **Sin MongoDB Charts:** los dashboards públicos del TCC dejan de existir hasta que la app tenga las
    pantallas de la ADR-0013.
  - **Límite de 400 KB por ítem:** cabe el envío agregado de hoy; si algún día el envío lleva estratos
    y barrios completos, estos van a S3 y el ítem guarda la dirección.
- **Lo que pasa a ser necesario:**
  1. Actualizar el runtime de las Lambdas de `nodejs14.x` a una versión con soporte y usar AWS SDK v3
     (`@aws-sdk/client-dynamodb` y `@aws-sdk/lib-dynamodb`), que ya viene en los runtimes actuales.
  2. Crear la tabla, los dos índices y los permisos en Terraform; eliminar las variables
     `MONGODB_*` y el `secrets.tf` comentado.
  3. Reescribir `database-adapter.js` manteniendo las mismas funciones (`inserirDocumento`,
     `listarLevantamentos`, `deletarLevantamento`) y agregar la grabación del ítem `MAPA#<ano>`.
  4. Cambiar la paginación de la API (`offset` por `cursor`) y de la pantalla de administración.
  5. No hay datos que migrar: la base de Atlas está vacía desde la pausa. Si hay envíos hasta el
     cambio, exportarlos de Atlas y volver a grabarlos con un script único.
  6. Marcar la [ADR-0006](0006-mongodb-atlas-e-charts.md) como sustituida por esta (hecho en la aceptación).

## Actualización (2026-12-02)

Todos los pasos se hicieron (Lambdas en `nodejs22.x`, tabla en `infra/dynamodb.tf`, paginación
por cursor, sin total). La [ADR-0018](0018-organizacoes-multi-tenant.md) puso la organización delante
de todas las claves y cambió `UF#` por región (`REG#`): `ORG#<org>#MUN#<município>`,
`ORG#<org>#REG#<região>`, `ORG#<org>#ANO#<país>#<ano>` y `ORG#<org>#MAPA#<país>#<ano>`. La tabla y
los índices (`por-uf`, `por-ano`) siguen siendo los mismos.

## Referencias

- `liraa-backend-serverless/lambda/adapters/database-adapter.js`,
  `lambda/gerenciar-levantamentos.js`, `lambda/processador.js`, `infra/*.tf`.
- `liraa-app/src/app/levantamento/listar-admin.page.ts`.
- [Atlas: pausar y terminar clústeres](https://mongodb.com/docs/atlas/pause-terminate-cluster/).
- [Atlas: límites de la capa gratuita](https://mongodb.com/docs/atlas/reference/free-shared-limitations/).
- [Precios de DynamoDB](https://aws.amazon.com/dynamodb/pricing/) y
  [capa gratuita de bases de datos de AWS](https://aws.amazon.com/free/database/).
