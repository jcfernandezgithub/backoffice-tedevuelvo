# Welcome to your Lovable project

## Versión 4.6.6

## Changelog

### Versión 4.6.6 - 2026-12-30

#### Operación: los enlaces del Monitor de correos abren la cuenta corporativa
- Los botones **«Abrir en Gmail»** y **«Abrir correo original»** ahora dirigen el acceso a **`administracion@tedevuelvo.cl`**, en lugar de abrir la primera cuenta de Google disponible en el navegador.
- Si esa cuenta ya está iniciada, el correo se abre directamente en ella, aunque el navegador tenga otras cuentas personales abiertas.
- Si no está iniciada, Google solicita iniciar sesión con **`administracion@tedevuelvo.cl`** en lugar de abrir una cuenta personal.
- Se conserva la restricción de abrir únicamente enlaces seguros de Gmail; un enlace inválido o de otro sitio no se ofrece.
- Cuando la persona debe iniciar sesión desde cero, Google puede dejarla en la bandeja principal de la cuenta corporativa y sería necesario volver a pulsar el enlace para abrir el correo puntual; con la sesión ya abierta entra directo.
- Se comprobaron **28 pruebas automáticas** del monitor y la respuesta real de Google sin sesión, que redirige a iniciar sesión con `administracion@tedevuelvo.cl`. Queda pendiente probarlo en el navegador del usuario con varias cuentas ya iniciadas y publicar los cambios en el sitio en vivo.

#### Operación: los enlaces del Monitor de correos quedan temporalmente bloqueados
- Los botones **«Abrir en Gmail»** y **«Abrir correo original»** se muestran deshabilitados, en gris y con un candado, hasta nueva indicación.
- Debajo del botón del detalle aparece la explicación para la persona usuaria: entrar a Gmail con la cuenta **`administracion@tedevuelvo.cl`** y buscar el correo por su asunto o número de requerimiento.
- La lógica que dirige el acceso a la cuenta corporativa se conserva intacta, de modo que reactivar los enlaces requiere un solo cambio.
- Se comprobaron **29 pruebas automáticas** del monitor y la pantalla real con correos simulados: los dos botones aparecen bloqueados y no queda ningún enlace activo a Gmail.

#### Versión visible
- Se actualizó la versión del login a **4.6.6**.

### Versión 4.6.5 - 2026-12-29

#### Operación: Monitor de correos sin leer
- Nuevo botón **Correos sin leer** en el encabezado de **Operación**, con el logotipo de Gmail a color, el total en un círculo destacado y el nivel más urgente bajo el nombre (por ejemplo, «30 críticos»). Cuando hay correos críticos, el borde y el número se muestran en rojo.
- El botón informa su estado sin abrir el panel: cargando, **Bandeja al día**, **Sin conexión** con el servicio o **Fuera de horario**.
- Al pulsarlo se abre un panel con los indicadores por tramo de espera (**Recientes** menos de 15 minutos, **Pendientes** de 15 a 29, **Atención** de 30 a 59 y **Críticos** de 60 o más), filtros, el listado con los más antiguos primero y el detalle de cada correo.
- Es solo consulta: no guarda correos, no responde, no los marca como leídos ni los asocia a solicitudes. Gmail es la fuente del estado de lectura y n8n aporta la clasificación y la priorización; las clasificaciones son orientativas y nunca confirman una aprobación o un rechazo.
- Se actualiza automáticamente cada 10 minutos, de lunes a viernes entre 09:00 y 19:00 hora de Chile y solo con la pestaña visible; permite actualizar manualmente a cualquier hora y avisa cuando llegan correos nuevos.
- La conexión es segura: el navegador consulta una función en Lovable Cloud, que primero valida la sesión y exige acceso a **Operación** antes de consultar n8n. La clave del webhook nunca llega al navegador y el destino está limitado al webhook productivo. El botón solo se muestra a usuarios con acceso a Operación, no a la cuenta compartida de Call Center ni a usuarios de alianza.
- Se amplió la espera del servicio hasta 120 segundos para respuestas de n8n que tardan más de 30 segundos. Una falla del servicio se informa como tal y nunca se presenta como una bandeja vacía.
- Se comprobaron **28 pruebas automáticas** del monitor y una consulta real al servicio de n8n, que respondió con la bandeja completa (58 correos sin leer, 21 críticos). Queda pendiente revisarlo con una sesión real de Operaciones y publicar los cambios en el sitio en vivo.

#### Versión visible
- Se actualizó la versión del login a **4.6.5**.

### Versión 4.6.4 - 2026-12-22

#### Call Center: ranking comercial en Documentos subidos
- La grilla destaca el **ranking comercial (#1, #2, #3…)** como dato principal, acompañado del nivel de prioridad **Alta, Media o Baja**. El puntaje sobre 100 queda como explicación secundaria dentro de **«¿Por qué?»**, no como una probabilidad de pago.
- El detalle resalta primero el ranking y explica el aporte de los cuatro criterios: **documentos del cliente, conversión histórica de la institución, monto estimado y conversión por edad**. Cada criterio muestra sus puntos, el máximo posible, una barra de aporte y los datos disponibles; **«¿Cómo se calcula?»** explica los pesos y los niveles informados por el servidor.
- La presentación admite **`cc-priority-v2`**: solo cuentan los documentos que debe subir el cliente (**cédula frontal, cédula trasera y mandato firmado**). La carta de corte y otros documentos internos no participan del puntaje; tener los documentos del cliente completos no confirma que estén completos los requisitos administrativos.
- Si el servidor no entrega datos suficientes para un criterio, se muestra **Sin dato / valor neutral**, sin interpretarlo como cero documentos pendientes ni inventar el puntaje.
- Al entrar por primera vez sin filtros de Documentos subidos guardados en la URL, se selecciona **prioridad Alta** y **Mayor prioridad**, con el **ranking #1 primero**. Los cambios posteriores de nivel, orden y filtros se conservan al navegar o recargar; **Restablecer** vuelve a la selección inicial de semana actual, Alta y mejor ranking primero.
- El encabezado **Ranking comercial** permite alternar el orden de mayor a menor prioridad y viceversa; también puede cambiarse desde el selector. El filtrado por nivel y el ordenamiento se solicitan al servidor sobre todo el resultado antes de paginar, sin ordenar únicamente la página visible.
- El contador semanal permanece independiente del nivel de prioridad y de los filtros de la búsqueda; se conserva la devolución mínima obligatoria de Call Center.

#### Call Center: descarga explícita del Excel
- **Exportar a Excel (N)** prepara todas las solicitudes de los filtros y el orden aplicados mediante una única instantánea del servidor. El archivo incorpora **puntaje comercial, nivel de prioridad y posición global** además de las columnas existentes.
- Cuando el archivo está preparado, se abre **Excel preparado** con el botón **Descargar Excel**. La descarga se inicia con ese clic, en lugar de intentarse automáticamente después de esperar las consultas; ya no se anuncia que el archivo fue descargado solo porque terminó su preparación.
- El botón permite volver a descargar el mismo archivo sin consultar todas las páginas nuevamente. El archivo preparado se mantiene solo en memoria y se descarta al cerrar el diálogo, cambiar filtros o sesión, o salir de Documentos subidos.
- Una instantánea vencida, un cambio de token, versión del puntaje o total, o una respuesta incompleta impide ofrecer un archivo parcial y muestra un error para volver a exportar desde el inicio.
- Se comprobaron **34 pruebas automáticas** y una descarga real desde la pantalla con **101 solicitudes simuladas**, dos páginas, ranking y caracteres **ñ** conservados. También se verificó la descarga repetida y el rechazo de una instantánea inválida; queda pendiente comprobar la descarga en el navegador del usuario y publicar los cambios en el sitio en vivo.

#### Certificados de cobertura: excepción de vigencia para BCI y Coopeuch
- **BCI (desgravamen y cesantía)** y **Coopeuch (solo cesantía)**: el inicio de vigencia es la fecha del cambio más reciente a **Documentos recibidos**; el término es ese inicio más los meses de las cuotas restantes.
- Coopeuch desgravamen y las demás instituciones conservan la regla general (inicio en **Ingresada**). Lider BCI y las cooperativas asociadas a Coopeuch no forman parte de la excepción.
- Aplica a los certificados individuales de Solicitudes y Cierre Mensual y a **Procesos Masivos → Certificados de Cobertura**.
- En el proceso masivo, las fechas de la excepción prevalecen sobre las de la planilla; si la solicitud no registra el paso por Documentos recibidos, la fila se omite con un aviso.
- Los certificados ya generados no cambian: deben regenerarse para tomar la nueva vigencia.
- Se actualizó la versión del login a **4.6.4**.

### Versión 4.6.3 - 2026-12-22

#### Cartas de corte: vigencia de poderes para todos los bancos
- Todas las instituciones utilizan el último certificado de vigencia de poderes recibido: **carátula 26438882**, emitido el **23 de noviembre de 2026**. No se limita a Falabella; reemplaza la carátula 26083073 para las nuevas cartas de todos los bancos.
- La misma regla se aplica en **Solicitudes**, **Cierre Mensual** y **Procesos Masivos → Cartas de Corte**, incluidas vistas previas y generación de PDF.
- Las cartas masivas incorporan los tres anexos: cédula legalizada, certificado notarial y certificado de vigencia de poderes, también para los formatos normales.
- Las cartas ya almacenadas no se modifican automáticamente: deben regenerarse si requieren el certificado actualizado. Es necesario publicar para aplicar los cambios en el sitio en vivo.

#### Versión visible
- Se actualizó la versión del login a **4.6.3**.

### Versión 4.6.2 - 2026-12-16

#### Actualización de vigencia de poderes en cartas de corte
- Se reemplazó el anexo de vigencia de poderes utilizado en las cartas de corte por el certificado del Conservador de Bienes Raíces de Santiago con **carátula 26438882**, emitido el **23 de noviembre de 2026**.
- El certificado anterior correspondía a la carátula **26083073**, emitida el 15 de septiembre de 2026.
- La actualización se aplica de forma compartida a **Solicitudes**, **Cierre Mensual** y **Procesos Masivos**, manteniendo el enlace público autorizado para incorporar el anexo a las vistas previas y los PDF.
- Se comprobó que el documento nuevo se visualiza completo y que las pruebas del proyecto pasan sin fallos. Las cartas generadas antes de publicar esta versión conservan el certificado anterior y deben regenerarse si requieren el documento vigente.

#### Versión visible
- Se actualizó la versión visible del login a **4.6.2**.

### Versión 4.6.1 - 2026-12-04

#### Dashboard: desglose por call center más claro y accionable
- **Un color por empresa:** cada call center tiene su propio color en el borde, el encabezado y el ícono de la tarjeta, para distinguirlas de un vistazo. La cuenta compartida `admin@callcenter.cl` y el grupo **Sin identificar** quedan en gris y no compiten por los reconocimientos.
- **Reconocimientos al que más aporta:** la tarjeta del call center líder muestra una etiqueta con estrella según el indicador elegido (**⭐ Más primas**, **⭐ Mejor ticket promedio** o **⭐ Más solicitudes**).
- **Gráfico «¿Quién aporta más?»:** ranking horizontal donde cada fila muestra el nombre completo sin cortes, su posición, el valor exacto y el **% del total**, con una barra de color debajo. Puede verse **por call center** o **por usuario** (los 10 primeros, con el call center al que pertenece cada uno) y medirse por **primas**, **ticket promedio** o **solicitudes**.
- **Gráfico ocultable:** el botón **Ocultar gráfico** / **Ver gráfico** lo pliega o despliega, y la pantalla recuerda la elección para la próxima visita.
- **Exportación a Excel:** al abrir los usuarios de un call center aparece **Exportar usuarios a Excel** (solo ese call center) y arriba del desglose **Exportar todo a Excel**, que descarga un archivo con un resumen por call center, una hoja con todos los usuarios y una hoja por cada call center. Cada hoja trae estado, solicitudes, primas, ticket promedio y participación, con formato de pesos y porcentajes.
- Se aprobaron las pruebas de líderes, gráfico y exportación; queda pendiente revisar el gráfico y descargar un Excel con datos reales tras publicar.

#### Call Center: Carta de Corte y certificados también para ADMIN
- En la vista Call Center de una solicitud, los usuarios con rol **ADMIN** ven ahora los botones **Carta de Corte** y **Certificados de Cobertura**, igual que los usuarios **CALLCENTER**.
- Los demás roles mantienen sus permisos anteriores en esa pantalla; un administrador sigue teniendo además los mismos botones en el detalle desde **Solicitudes** y **Cierre Mensual**.
- Se aprobaron las pruebas de roles permitidos, roles excluidos y sesión ausente; queda pendiente confirmarlo con una sesión real.

#### Alianzas: búsqueda de usuarios más cómoda
- Al escribir en el filtro de usuarios de una alianza, la búsqueda espera **medio segundo** desde que se deja de escribir, en lugar de buscar con cada letra.
- Presionar **Enter** busca de inmediato, y limpiar los filtros también vacía el campo.

#### Versión visible
- Se actualizó la versión visible del login a **4.6.1**.

### Versión 4.6.0 - 2026-12-04

#### Exportación histórica completa en Cierre Mensual
- Con **Estado en fecha** activo, el botón **Exportar todo el resultado filtrado** obtiene todas las solicitudes de la última búsqueda aplicada mediante una única consulta a `export-historical`, sin limitarse a la página visible.
- Permite descargar el **Excel completo** y generar **Altas CIA Desgravamen y Cesantía**; el Excel muestra el estado al corte y el estado actual en columnas separadas.
- Se muestran los filtros aplicados y las cantidades incluidas; si se filtra por un seguro, se deshabilita el archivo CIA del otro.
- Los folios se asignan recién al confirmar Desgravamen, reutilizando los existentes. Respuestas incompletas, errores o folios faltantes bloquean la descarga para evitar archivos parciales.
- La exportación permanece solo en memoria y se descarta al cambiar los filtros aplicados, desactivar Estado en fecha o salir de la pantalla; cambiar de página no la altera. Las exportaciones normales y las de Solicitudes mantienen su funcionamiento anterior.

#### Call Center: exportar Documentos subidos a Excel
- En la pestaña **Documentos subidos** se agregó el botón **Exportar a Excel (N)**, que descarga todas las solicitudes de la búsqueda aplicada (recorriendo todas las páginas), no solo la página visible.
- Columnas: ID solicitud, cliente, RUT, correo, teléfono, institución, monto estimado, documentos subidos en el rango, último documento subido, tipos de documento y fecha de creación.

#### Certificados masivos: ñ y tildes en archivos CSV
- Se corrigió la lectura de CSV de Excel para conservar **ñ, Ñ y tildes** en direcciones, comunas y beneficiarios, antes de generar el PDF.
- Se aceptan archivos **UTF-8**, **Windows-1252** y **UTF-16 con BOM**, normalizando las letras compuestas; el CSV de ejemplo incluye BOM UTF-8 para facilitar su apertura en Excel.
- Si el archivo ya contiene caracteres dañados, se solicita exportarlo nuevamente desde la planilla original, sin inventar las letras perdidas.
- Se comprobó la dirección **Vicuña Mackenna** en los certificados de Banco de Chile, genérico y Chevrolet. Los documentos ya generados no se modifican automáticamente y deben regenerarse tras desplegar la corrección.

#### Generación de documentos para usuarios CALLCENTER
- En la vista **Call Center**, todos los usuarios con rol **CALLCENTER** pueden visualizar los botones de **Certificados de Cobertura** y **Carta de Corte**, sin depender del correo especial `admin@callcenter.cl`.
- Se conserva la excepción existente de ese correo, las restricciones de los demás roles, los accesos a páginas y las validaciones de mandato y datos confirmados; la autorización del servidor no cambia.
- Se aprobaron seis pruebas de visibilidad por rol y sesión; queda pendiente verificar la apertura con una sesión CALLCENTER real.

#### Dashboard: desglose de la venta por call center y usuario
- La sección **Call Center** del Dashboard muestra ahora el bloque **Desglose por call center**: una tarjeta por empresa (según el dominio del correo del usuario) con **Solicitudes gestionadas**, **Total primas estimadas**, **Ticket promedio** y **% de las gestionadas**.
- Al abrir una tarjeta se despliega la tabla de sus usuarios con **Usuario**, **Correo**, **Estado** (Activo, Inactivo o Desconocido), **Solicitudes**, **Primas estimadas**, **Ticket promedio** y **% del call center**.
- Cada indicador compara el período seleccionado con el anterior; un grupo o usuario ausente en la comparación parte desde cero, y cuando el valor anterior es cero se muestra **Sin base de comparación**.
- La **cuenta compartida** `admin@callcenter.cl` conserva su venta en un grupo propio, sin repartirla entre los usuarios nuevos; el grupo **Sin identificar** agrupa las ventas sin autor resoluble o sin empresa configurada.
- El desglose se acepta solo con la versión de contrato `call-center-breakdown-v1`; si la respuesta no lo trae o la versión no coincide, el bloque no se muestra y los totales actuales siguen funcionando igual. Un desglose vacío válido se distingue de una respuesta antigua y muestra **No hay gestiones para desglosar en el período seleccionado**.
- Se aprobaron veintidós pruebas de contrato, adaptación, comparación y estados; queda pendiente verificar el desglose con datos reales tras publicar.

#### Versión visible
- Se actualizó la versión visible del login a **4.6.0**.

### Versión 4.5.9 - 2026-12-03

#### Archivo de altas CIA Cesantía (Cierre Mensual)
- Se agregaron las columnas **Institución bancaria** y **Número de crédito**, ubicadas en las columnas **N** y **O** (después del email y antes de la dirección del asegurado), sin quitar columnas existentes.

#### Pagos masivos validados contra la nómina del banco
- Al marcar solicitudes como **Pagada** desde el archivo carga_tdv, se valida por defecto contra la **nómina del banco en PDF**, cruzando por RUT y monto exacto.
- Solo los registros cuya referencia dice **Pagado** pueden cambiar de estado; rechazos, faltantes y montos que no coinciden quedan bloqueados con su motivo. Omitir la validación requiere confirmación.
- Los rechazados por el banco aparecen en la caluga **Con problema**, con acceso directo a **Correos de datos bancarios** con esas solicitudes precargadas para volver a pedir los datos.
- Esta validación ocurre en el navegador; el servidor aún no la exige.

#### Estado en fecha con búsqueda histórica del servidor
- En **Cierre Mensual** y **Solicitudes**, con «Estado en fecha» activo, cada página se consulta al servicio histórico del servidor (20 por página), en lugar de descargar todo el período.
- Se muestra el estado que tenía cada solicitud al cierre de la fecha Hasta (hora de Chile) y la fecha del último movimiento.
- Desde y Hasta son obligatorios; ante un error se muestra el motivo con opción de reintentar, sin volver al método antiguo.
- En este modo la exportación queda pendiente de habilitación y la selección se limita a la página visible.

#### Certificados de Cobertura masivos
- El CSV solo exige la columna **publicId**; el resto de columnas son opcionales.
- El **número de operación** es opcional en el CSV: si no viene, se toma de la solicitud; si falta en ambos, la fila se omite con su motivo.
- El **sexo** se toma de la solicitud cuando está guardado; si falta, se puede informar M o F en el CSV, y si no existe en ninguna parte se avisa que la solicitud requiere ese dato.

#### Versión visible
- Se actualizó la versión visible del login a **4.5.9**, sin modificar solicitudes, pagos ni reglas de negocio.

### Versión 4.5.8 - 2026-11-25

#### Visor de contraseña en el login
- El campo **Contraseña** del login incorpora un **ojito** a la derecha que permite ver la contraseña escrita y volver a ocultarla con el mismo botón.
- El botón alterna el campo entre texto y contraseña, informa su estado a lectores de pantalla (**Mostrar contraseña** / **Ocultar contraseña**) y es alcanzable con el teclado.
- No altera la validación ni el envío del formulario: la contraseña se envía exactamente igual que antes.

#### Versión visible
- Se actualizó la versión visible del login a **4.5.8**, sin modificar solicitudes, pagos ni reglas de negocio.

### Versión 4.5.7 - 2026-11-19

#### Autores del historial de solicitudes
- El historial de estados en Solicitudes y Cierre Mensual muestra el **nombre del usuario** que realizó cada cambio cuando el backend lo informa (`byName`), en lugar del identificador interno.
- Presentación según el contrato del backend: **nombre actual** (LOOKUP), **nombre guardado al actuar** (SNAPSHOT), **Sistema** solo con marcador confirmado, **Autor no registrado** y **Usuario no disponible** con el ID como referencia secundaria.
- Los registros antiguos sin nombre conservan la presentación previa del identificador; el frontend no consulta el directorio de usuarios ni infiere identidades.
- Verificado con datos simulados en computador y teléfono, temas claro y oscuro; pendiente comprobación con sesión real y backend desplegado.

#### Versión visible
- Se actualizó la versión visible del login a **4.5.7**, sin modificar solicitudes, pagos ni reglas de negocio.

### Versión 4.5.6 - 2026-11-16

#### Compatibilidad y comprobaciones tras la actualización del backend
- Los listados generales modificados por el backend (`/refund-requests` y `/refund-requests/admin`) no requieren ajustes en el frontend: Solicitudes conserva los servicios `listV2` y `search`, y Documentos subidos conserva su endpoint dedicado.
- Las consultas capturadas después de iniciar sesión confirmaron respuestas HTTP **200** de `listV2`, indicadores del Dashboard, alianzas, usuarios de alianzas y contador de cambios bancarios. Esta comprobación no certifica todas las páginas ni todos los filtros.
- Se ejecutaron **25 pruebas automáticas sin fallos** para contratos del Dashboard, filtros y paginación de Documentos subidos y avisos de la campana; estas pruebas no sustituyen la validación del backend desplegado.
- Quedan pendientes las búsquedas y la paginación completa con sesión autorizada, incluida Documentos subidos de Call Center. El resumen de Alertas respondió HTTP 200, pero informó evaluación fallida y datos desactualizados, con última evaluación exitosa el **14/11/2026**; requiere revisión del backend.

#### Versión visible
- Se actualizó la versión visible del login a **4.5.6**, sin modificar solicitudes, pagos ni reglas de negocio.

### Versión 4.5.5 - 2026-11-15

#### Call Center: Documentos subidos por revisar
- Nueva pestaña **Documentos subidos**, junto a **Búsqueda general**, para encontrar solicitudes en **Documentos pendientes** con archivos cargados en un rango de fechas, reutilizando la grilla y el acceso al detalle existentes.
- Integración autenticada con `GET /refund-requests/admin/call-center/document-uploads`: el servicio aplica los filtros antes de paginar, devuelve cada solicitud una sola vez y mantiene la **devolución mínima obligatoria** de Call Center. El frontend no aplica filtros de negocio adicionales sobre los resultados.
- Búsqueda por **fecha de carga desde/hasta**, con accesos rápidos **Hoy**, **Ayer**, **Últimos 7 días** y **Semana actual**, y filtros por búsqueda, institución, tipo de documento, seguro y origen/alianza. Los filtros se conservan en la URL al navegar al detalle y regresar.
- La grilla incorpora **Archivos en rango** y **Última carga en rango**, con orden por fecha de carga y paginación del servicio; las fechas se muestran en horario de Santiago.

#### Contador semanal y aviso destacado
- El contador de la pestaña informa **solicitudes**, no cantidad de archivos: solicitudes en Documentos pendientes con documentos cargados durante la **semana actual, de lunes a domingo, en horario de Santiago**, respetando la devolución mínima. Cada solicitud cuenta una sola vez.
- El total semanal se consulta de forma independiente y **no cambia al buscar otro rango o aplicar otros filtros**; se muestra el período correspondiente para evitar confundirlo con el total de la búsqueda.
- La pestaña destaca **Por revisar · Esta semana**, con icono de carga, contador visible y flecha de acceso. El contador utiliza un pulso sutil de hasta tres repeticiones cuando hay solicitudes y la pestaña no está activa, respetando la preferencia de movimiento reducido.
- Se incorporan estados de carga, error y acceso denegado; las consultas están aisladas por sesión y filtros, y se limpian al cambiar la autenticación.

#### Verificación y versión visible
- La integración se comprobó con **27 pruebas** de fechas, filtros, contratos y errores, y navegación con respuestas simuladas en computador y teléfono; no se modificaron solicitudes reales. La validación con el servicio real sigue pendiente de una sesión autorizada.
- Se actualizó la versión visible del login a **4.5.5**.

### Versión 4.5.4 - 2026-11-13

#### Corrección de cédula legalizada en cartas de corte
- Se corrigió la carga del adjunto en el dominio de producción **backoffice.info-tedevuelvo.cl**, donde la ruta relativa del recurso devolvía 404 y la cédula no aparecía en la vista previa ni en el PDF.
- **Solicitudes**, **Cierre Mensual** y **Procesos Masivos** utilizan el mismo resolutor versionado del adjunto, con una URL absoluta al origen de publicación de Lovable y carga anónima CORS para incorporar la imagen en el PDF.
- Se verificó la carga de la cédula en la vista previa y su inclusión en una carta de prueba. La corrección requiere desplegar esta versión en el dominio de producción; las cartas ya almacenadas deben generarse y subirse nuevamente.

#### Versión visible
- Se actualizó la versión visible del login a **4.5.4**.

### Versión 4.5.3 - 2026-11-13

#### Sistema de Alertas operativas
- Nueva pestaña **Alertas operativas** dentro de **Operación**, independiente del Dashboard y sus reportes. El acceso respeta los roles y permisos del usuario; la configuración está reservada a Administración.
- Integración con los servicios `backoffice-alerts` para resumen, listado paginado, detalle, evidencia, historial, configuración y acciones de revisión. La detección y las autorizaciones permanecen a cargo del backend; las consultas comparten un corte de datos aislado por sesión y permisos, renovado cuando corresponde.
- Se incorporan cuatro tipos de alerta: **Un RUT con cuentas distintas**, **Volumen mensual de pagos por RUT**, **Una cuenta con distintos RUT** y **Cambios de cuenta cercanos al pago**. Administración puede configurar su activación, prioridad y parámetros; no se activan reglas automáticamente desde el frontend.
- La regla de volumen mensual puede detectar un caso por cantidad de solicitudes pagadas o por monto mensual, sin exigir ambas condiciones. Los umbrales y ventanas utilizados son los configurados en el servicio, no valores fijos del navegador.

#### Análisis y revisión de casos
- Nuevo **Panorama de alertas**, con conteos por estado de revisión, distribución porcentual por tipo y prioridades de detección. Los porcentajes usan el total de casos sin cerrar del resumen filtrado, no los registros de la página; no representan por sí solos condiciones activas confirmadas.
- Bandeja simplificada con filtros y diagnósticos secundarios desplegables; las advertencias de actualización y calidad de datos permanecen visibles.
- **Sigue presente** queda preseleccionado en **Situación detectada** al entrar y al restablecer los filtros. Se distinguen también los casos que ya no cumplen y los resultados no confirmados que informa el servicio.
- La situación se presenta mediante `conditionStatus`, sin interpretar `conditionActive` por sí solo. El detalle separa la versión y prioridad de la detección histórica de la regla vigente y la última evaluación aplicada.
- **Ver caso** abre los antecedentes sin asignar la alerta. **Tomar caso** inicia la revisión; se incorporan reasignación, comentarios, resolución e historial según los permisos del servicio.
- La reasignación muestra únicamente usuarios activos de **Administración** y **Operaciones**, consultados por rol antes de paginar para evitar listas vacías o la inclusión de clientes.
- El detalle destaca **¿Qué originó esta alerta?**, mostrando el motivo entregado por el servidor y orientación según la regla, sin inventar qué campo produjo la detección.
- Estados, bancos y tipos de cuenta se presentan con etiquetas en español y cuentas enmascaradas. No se infiere igualdad de cuentas por sus terminaciones ni se muestran datos actuales que el servicio no entrega; se conserva la evidencia histórica disponible.
- Una alerta que deja de cumplir los criterios no se elimina ni se resuelve automáticamente: su situación detectada y su estado de revisión son independientes.

#### Evaluación manual de alertas
- Botón **Evaluar ahora**, exclusivo de Administración, con confirmación que advierte que el proceso puede ser lento y recomienda ejecutarlo fuera del horario operativo.
- Inicio asíncrono con clave de idempotencia, recuperación de ejecuciones al volver a la pantalla y seguimiento del avance y resultado según el ritmo indicado por el servidor. No se reintenta automáticamente la petición de inicio.
- Solo se conserva la solicitud pendiente y su clave por proyecto y usuario para recuperar un inicio incierto; el corte de alertas se renueva después del éxito global. El servicio controla las ejecuciones simultáneas y el resultado definitivo.
- Se corrigió la estabilidad de la vista durante actualizaciones en caliente para evitar estados incompatibles en el seguimiento de la evaluación.

#### Campana de notificaciones
- La campana informa las alertas **Pendientes** a usuarios con acceso y, por separado, las alertas **En revisión asignadas al usuario conectado**, conservando los avisos de cambios bancarios para Administración.
- Ambos conteos incluyen únicamente la situación **Sigue presente** y se consultan cada minuto. Los enlaces abren la pestaña de Alertas operativas con los mismos filtros; las alertas asignadas a otros usuarios no se incluyen en el aviso personal.

#### Directorio de entidades financieras
- Directorio administrativo de entidades financieras y correos en **Ajustes → Entidades financieras**, con consulta, creación, edición y eliminación, independiente de la calculadora y los envíos bancarios.
- Acceso condicionado al rol ADMIN entregado por el backend, incluyendo respuestas con un objeto `role` en lugar de un arreglo `roles`. La antigua dirección independiente redirige a la pestaña de Ajustes para conservar los enlaces existentes.

#### Carta de corte: cédula legalizada actualizada
- Se incorporó la cédula legalizada del archivo **Documento_escaneado.pdf**, con certificación notarial del **12 de noviembre de 2026**, reemplazando el adjunto antiguo en la vista previa y generación de cartas de corte de **Solicitudes**, **Cierre Mensual** y **Procesos Masivos**.
- Todos los generadores referencian la misma copia versionada del documento, alojada como recurso CDN. Se conservan las dos caras de la cédula, la certificación y los otros anexos de la carta.
- El cambio aplica a cartas nuevas; una carta previamente almacenada debe generarse y subirse nuevamente a la carpeta del cliente, confirmando el reemplazo.

#### Verificación y versión visible
- Se ejecutaron pruebas de contratos, filtros, porcentajes, permisos, responsables, evaluación manual y notificaciones; las comprobaciones de las pantallas protegidas usaron respuestas simuladas, sin ejecutar evaluaciones ni modificar solicitudes reales.
- Se generó una carta de prueba y se revisó visualmente su página 2: cédula actualizada completa, sello del 12 NOV 2026 y sin recortes. La verificación autenticada de sustitución de cartas y de los flujos de alertas con el servicio real sigue pendiente de acceso autorizado.
- Se actualizó la versión visible del login a **4.5.3**.

### Versión 4.5.2 - 2026-10-31

#### Solicitud masiva de datos bancarios
- Nueva pestaña en **Procesos Masivos** para seleccionar solicitudes en **Pago programado**, revisar los destinatarios y confirmar el envío de correos usando el mismo servicio del envío individual.
- Selección individual, por página o mediante **Seleccionar todas**, que reúne todas las páginas del filtro actual y excluye solicitudes sin correo válido o monto aprobado. Si falla la carga de una página, no se aplica una selección parcial.
- El nombre y el identificador de cada solicitud permiten abrir su detalle en una nueva pestaña, conservando la selección del lote.
- Antes de cada envío se consulta nuevamente la solicitud; los correos se procesan secuencialmente, sin cambiar estados ni reintentar automáticamente.
- Los casos ya procesados muestran una advertencia y permiten continuar; los errores reales detienen el lote. Un fallo en la consulta previa no se registra como intento de envío.
- Se utiliza el identificador público para consultar el detalle y enviar el correo. La respuesta del servicio no certifica la recepción en la bandeja del cliente.
- Se aprobaron 13 pruebas y se verificó la selección entre páginas, la apertura del detalle y la limpieza de selección con respuestas simuladas, sin enviar correos ni modificar solicitudes reales.

#### Desplazamiento de listados
- Solicitudes, Cierre Mensual y Call Center incorporan una barra superior siempre visible para desplazarse horizontalmente y acceder a todas las columnas, sin ensanchar la página ni cambiar las tarjetas móviles.

#### Versión visible
- Se actualizó la versión del login a **4.5.2**.

### Versión 4.5.1 - 2026-10-30

#### Validación de póliza mensualizada de Cardiff
- Se bloquea el ingreso de la póliza **226071739** de Cardiff, porque es mensualizada y no permite gestionar la portabilidad del cliente.
- Al escribir ese número, se muestra un aviso inmediato al ejecutivo junto al campo de póliza en la edición de datos confirmados y en las cartas de corte de Solicitudes, Call Center y Cierre Mensual.
- La edición impide guardar esa póliza y las cartas de corte bloquean la vista previa; al corregir el número, desaparece el aviso.
- La validación compartida también rechaza los intentos de guardar esa póliza desde otras vías del frontend, antes de enviar la actualización al servicio. No se modificó el backend ni se migraron solicitudes existentes.
- Se agregaron pruebas para el número restringido, espacios exteriores y otras pólizas; se verificó visualmente el aviso y bloqueo con datos de prueba, sin modificar solicitudes reales.

#### Versión visible
- Se actualizó la versión del login a **4.5.1**.

### Versión 4.5.0 - 2026-10-22

#### Envío de Datos al Banco desde CSV
- Nueva pestaña en **Procesos Masivos** para cargar un CSV, revisar las solicitudes y confirmar el envío, mostrando nombre del cliente, RUT, entidad bancaria y estados con glosas en español.
- Se consulta nuevamente el estado antes de ejecutar y se aceptan solicitudes en **Documentos pendientes** o **Ingresado**. Ambas pasan a **Documentos recibidos**, activando el flujo n8n que posteriormente las deja en **Ingresado**; desde Ingresado se fuerza el cambio.
- Este proceso masivo omite las validaciones con IA de cédulas y documentos de crédito, manteniendo los demás requisitos documentales y del crédito, sin modificar las validaciones individuales.
- Los cambios se ejecutan secuencialmente y se detienen ante errores inciertos, sin reintentos automáticos. La respuesta del cambio de estado no confirma la finalización de n8n ni garantiza que sus flujos no se solapen.
- Los resultados consultan el estado actualizado con intentos limitados y permiten **Actualizar resultados** sin repetir el cambio de estado. Ver Ingresado no certifica que n8n haya finalizado.
- Las observaciones de los cambios masivos, tanto de envío bancario como de pagos, identifican el proceso y al ejecutor (nombre, correo e ID); no se ejecutan sin un usuario identificado.

#### Indicadores de Call Center
- Se excluyen las re-gestiones: cada solicitud se cuenta únicamente en el período de su primera transición histórica válida a **Documentos recibidos**, ignorando auto-transiciones y solicitudes canceladas.
- Solicitudes gestionadas, primas estimadas, ticket promedio y gráfico utilizan el mismo universo de primeras gestiones.
- Nuevo desglose de los mismos indicadores por **Desgravamen** y **Cesantía**, presentado en calugas con la estética habitual, conservando los totales generales.
- Los grupos **Ambos seguros** y **Sin tipo confirmado** se mantienen separados, sin duplicar solicitudes ni asignar primas de forma especulativa.

#### Prima de póliza en los indicadores de Call Center
- **Total primas estimadas**, **ticket promedio** y el desglose por seguro usan ahora la **Prima total calculada** guardada en cada solicitud (`newTotalPremium`), la misma cifra del detalle, en lugar de multiplicar prima mensual nueva × cuotas restantes.
- Cuando una solicitud no tiene ese valor guardado, se conserva la fórmula anterior (prima mensual × cuotas restantes) para no dejar el indicador en cero.
- El número de solicitudes gestionadas no cambia: sigue siendo el universo de primeras gestiones del período.
- Se corrigió el aviso del indicador, que describía la fórmula antigua, y se dejó de mostrar una pantalla en blanco al cargar el dashboard.

#### Dashboard conectado a servicios agregados
- El Dashboard ya no descarga todas las solicitudes para calcular en el navegador: consume seis servicios agregados (`summary`, `call-center-summary`, `requests-timeseries`, `call-center-timeseries`, `payments-timeseries` y `status-distribution`) con el rango de fechas seleccionado.
- Cada bloque tiene su propio estado (cargando, error o sin datos) y se puede reintentar sin afectar a los demás; un fallo parcial ya no deja la pantalla en blanco.
- Las consultas se guardan de forma aislada por usuario y permisos, endpoint, rango de fechas y granularidad. Al cambiar de sesión o perder el acceso, las consultas del Dashboard se cancelan y se retiran de la caché, sin afectar a Operación.
- La respuesta de cada servicio se valida antes de usarla, y se conservan los totales, las participaciones por seguro y el orden de las series que entrega el backend, sin recalcularlos en el front.
- El Dashboard exige que la URL de la API esté definida explícitamente en el entorno (`VITE_API_BASE_URL`); si falta, no cae en una URL silenciosa. Los servicios antiguos mantienen su valor heredado.
- Se agregó `docs/backend/dashboard-integration-validation.md` con la validación de contratos realizada.

#### Comparación de períodos en el Dashboard
- Nuevo interruptor **Comparar períodos**, con dos modos: **Período anterior** (de la misma duración que el rango seleccionado) o **rango personalizado**.
- La desviación se muestra en las calugas de resumen, en el pipeline y como series comparativas en los gráficos, con cifras grandes, flechas y colores para distinguirla de un vistazo.
- El valor del período anterior queda separado del dato principal, que sigue siendo el protagonista de cada caluga.
- Con el interruptor apagado no se muestra ninguna comparación ni desviación.
- La comparación vuelve a consultar los mismos servicios con el segundo rango, por lo que no requiere cambios de backend.

#### Vista móvil de Dashboard y Operación
- Fechas, filtros, pestañas y botones con área táctil amplia en móvil; los filtros rápidos y las pestañas se desplazan dentro de su propio contenedor sin ensanchar la página.
- Las calugas de resumen pasan a una sola columna en los anchos más estrechos, el pipeline se apila verticalmente y los gráficos y reportes usan márgenes reducidos.
- En la barra superior, el nombre y el rol se ajustan sin cortarse y la campana y el botón **Salir** mantienen su tamaño; el título del sitio se oculta en pantallas chicas.
- Las columnas de la aplicación permiten reducirse y las tablas anchas se desplazan dentro de su tarjeta, de modo que ninguna vista móvil fuerza el ancho de la página.
- La vista de escritorio conserva su distribución y los cálculos no cambian.

#### Estabilidad de la sesión y etiqueta del menú
- La identidad de la sesión se mantiene en un almacén independiente (`src/state/authContextStore.ts`) para que las actualizaciones del entorno en caliente no desmonten a los consumidores del contexto y el usuario conserve la sesión al refrescar un módulo.
- Se retiró el distintivo **"En desarrollo"** del ítem **Dashboard** en el menú lateral; el menú ya no muestra esa etiqueta.

#### Nómina de devoluciones y versión
- El selector de bancos utiliza el catálogo del servicio, con normalización de nombres y alias para mantener la compatibilidad con la generación existente de archivos.
- Se corrigió la lectura de bancos que llegaban sin código SBIF, completándolo mediante el mapeo por nombre; los códigos aún no confirmados requieren validación antes de usarlos operativamente.
- Se actualizó la versión visible del login a **4.5.0**.

### Versión 4.4.9 - 2026-10-16

#### Corrección del cálculo de Cesantía
- La prima restante del banco ahora se calcula sobre el **monto total del crédito**, no sobre el saldo insoluto: monto del crédito × tasa mensual del banco × cuotas pendientes.
- El tramo y la tasa de Cesantía del banco se seleccionan utilizando el monto total del crédito.
- El cálculo TeDevuelvo se mantiene sin cambios: saldo insoluto × tasa mensual preferencial × cuotas pendientes.
- La corrección aplica en la Calculadora y en la edición del snapshot de solicitudes, mediante la función de cálculo compartida. No se modifica Desgravamen.
- El detalle del cálculo y el PDF distinguen la base Banco de la base TeDevuelvo y muestran el costo mensual del seguro correspondiente.
- Se actualizó la versión del login a **4.4.9** y se acercó el pie de versión al formulario.

### Versión 4.4.8 - 2026-10-01

#### Correcciones y mejoras
- **Excel Altas CIA (Solicitudes y Cierre Mensual)**: corregido el desplazamiento del formulario; la lista ocupa el espacio disponible y el encabezado y los botones quedan siempre visibles.
- **Certificado de Cesantía**: el campo "Monto Cuota" ahora se precarga con el valor cuota guardado en la solicitud (`cuotaActual`), en Solicitudes, Cierre Mensual y Procesos Masivos.
- **Detalle de solicitud**: nuevo campo "Valor cuota del crédito" en "Datos confirmados del crédito" (Solicitudes y Cierre Mensual); muestra "Por Confirmar" cuando no existe.

### Versión 4.4.7 - 2026-09-25

#### Corrección: reconocimiento del rol Operador
- El servidor entrega el rol con el nombre "Operador", que la pantalla no reconocía (solo aceptaba "operaciones") y lo trataba como Solo lectura.
- `mapRoleToFrontend` en `src/services/authService.ts` ahora también reconoce "operador"/"operator"/"operations" como `OPERACIONES`.
- Con esto el Operador vuelve a ver el botón para proponer cambios en "Datos para devolución" (Pago programado), sujetos a aprobación de un administrador.

### Versión 4.4.6 - 2026-09-25

#### Flujo de aprobación de cambios de cuenta bancaria
- Nueva página **Cambios bancarios** con bandeja de revisión para administradores: lista tipo correo con avatar del cliente, cuenta propuesta para la devolución (banco y cuenta enmascarada), motivo, solicitante y fecha.
- Pestañas **Pendientes / Aprobadas / Rechazadas / Canceladas** para revisar el historial completo de solicitudes, mostrando quién solicitó y quién resolvió cada cambio con sus fechas.
- El acceso a la bandeja se realiza desde una **campana de notificación** junto al nombre del usuario (solo administradores), con contador de pendientes y animación de alerta (sacudida, halo pulsante y contador rojo con onda expansiva) cuando hay cambios por revisar.
- El tipo de cuenta se selecciona desde una lista fija ("Cuenta Corriente" / "Cuenta Vista"), sin depender del catálogo del servicio; el banco sigue viniendo del catálogo del servidor.

#### Permisos sobre los datos para devolución
- **Administrador**: edita y aplica el cambio de cuenta directamente, sin aprobación.
- **Operaciones**: propone el cambio, que queda pendiente de aprobación de un administrador (motivo obligatorio).
- **Alianzas, Call Center y Solo lectura**: solo visualizan los datos, sin opción de agregar ni modificar la cuenta.
- Con un cambio pendiente, la edición queda bloqueada hasta que se resuelva, y el pago/nómina se bloquean para esa solicitud.

#### Corrección en página de Usuarios
- La marca "Tú" y los bloqueos de acciones (editar, cambiar rol, desactivar) ahora se calculan según el usuario con sesión iniciada, en lugar de estar fijados a un correo específico.

#### Especificaciones para backend
- Se agregó `docs/backend/inactive-user-login-block.md`: bloqueo de login para usuarios inactivos (respuesta `403 USER_INACTIVE`), invalidación inmediata de sesiones al desactivar un usuario, registro de `lastLoginAt` para la columna Último acceso, y validación de que ningún usuario pueda desactivarse a sí mismo.
- Se agregó `docs/backend/bank-info-change-approval.md`: contrato completo del flujo de aprobación de cambios de cuenta bancaria (modelo de datos, endpoints, errores, notificaciones y bloqueo de pago).


### Versión 4.4.5 - 2026-09-23

#### Cálculo de tasa desde la prima para seguros de Cesantía
- El modo "Calcular desde la prima" del diálogo **Editar snapshot de cálculo** ahora detecta automáticamente el tipo de seguro de la solicitud.
- Para **Desgravamen** se mantiene la fórmula: tasa = prima total ÷ monto del crédito (redondeada a 2 decimales).
- Para **Cesantía** se aplica la fórmula específica: tasa = prima total ÷ monto del crédito ÷ cuotas originales del crédito (redondeada a 4 decimales), ya que la prima de cesantía se cobra por cuota.
- Antes de confirmar se muestra la fórmula aplicada, la tasa resultante y la prima reproducida por esa tasa, permitiendo validar el cálculo.
- El motivo del cambio se completa automáticamente con la fórmula utilizada, dejando trazabilidad del origen de la tasa manual.
- Se corrigió la reconstrucción de la prima total calculada al aplicar una tasa manual, evitando que quedara guardada en cero cuando el campo de override estaba vacío.

#### Corrección de tasas manuales en la Calculadora
- Se unificó la unidad de ingreso de las tasas manuales de Cesantía con la utilizada en la edición de solicitudes: ahora se ingresan y muestran como porcentaje mensual (%), evitando cálculos diez veces menores por interpretarlas como por mil (‰).
- El modo análisis de la Calculadora permite obtener automáticamente la tasa desde la prima total confirmada.
- Para **Desgravamen**, la tasa se calcula como prima total ÷ monto del crédito y se redondea a 2 decimales.
- Para **Cesantía**, la tasa mensual se calcula como prima total ÷ monto del crédito ÷ cuotas originales y se redondea a 4 decimales.
- La Calculadora muestra la fórmula y la tasa resultante antes de aplicarla mediante el botón **Usar**, manteniendo oculta y sin posibilidad de edición la tasa preferencial TDV.

### Versión 4.4.4 - 2026-09-16

#### Actualización de certificado de vigencia Falabella
- Se reemplazó el certificado de vigencia de poderes utilizado en las cartas de corte para **Falabella**.
- El nuevo documento corresponde al certificado emitido por el Conservador de Bienes Raíces de Santiago con fecha 15 de septiembre de 2026 y carátula 26083073, vigente al 14 de septiembre de 2026.
- El archivo se actualizó en `src/assets/certificates/certificado-vigencia-falabella.jpg` y los tres flujos de generación de cartas de corte lo utilizan automáticamente sin cambios adicionales.

### Versión 4.4.3 - 2026-09-15

#### Mejora en identificación de bancos al editar tasas del snapshot
- Se corrigió en el diálogo **Editar snapshot de cálculo** la identificación del banco cuando el nombre guardado en la solicitud no coincidía exactamente con la lista interna de instituciones.
- Ahora el editor busca directamente en las tasas cargadas en **Ajustes > Tasas para Cálculo**, tolerando variaciones en el nombre del banco (por ejemplo, "Banco Ripley" vs. variantes de escritura).
- Si no se encuentran tasas para la institución, el mensaje de error indica el nombre exacto detectado, facilitando su revisión y carga en Ajustes.
- Se mantienen ocultas las tasas preferenciales TDV; solo se permiten editar las tasas bancarias mensuales de Desgravamen y Cesantía.

### Versión 4.4.2 - 2026-09-11

#### Alerta de edición de tasa para Banco de Chile
- Se agregó en el diálogo **Editar snapshot de cálculo** una alerta destacada cuando la solicitud pertenece al **Banco de Chile** y aún no se ha registrado una tasa manual.
- La alerta recuerda al ejecutivo que la tasa real del crédito frecuentemente difiere de la tabla histórica, lo que afecta directamente el monto de devolución calculado.
- Incluye un botón **Editar tasa** que abre directamente el editor manual, permitiendo ingresar la tasa mensual de Desgravamen o calcularla desde el monto total de la prima confirmada.
- Una vez registrada una tasa manual o abierto el editor, la alerta se oculta automáticamente para evitar repetir información.

### Versión 4.4.1 - 2026-09-04

#### Cambio de estado masivo: Pago programado → Pagado
- Se agregó en **Procesos Masivos** una nueva pestaña **Pagos (carga_tdv)** para ejecutar cambios de estado en lote.
- El usuario carga el archivo `carga_tdv_*.csv` generado desde **Nómina de devoluciones**.
- Cada fila se valida contra el sistema: se verifica que la solicitud exista y que se encuentre en estado **Pago programado**.
- Se permite marcar/desmarcar las solicitudes válidas antes de ejecutar la acción.
- Al confirmar, las solicitudes seleccionadas pasan a estado **Pagada** con la nota "Proceso masivo de cambio de estado" y se registra el `realAmount` indicado en el archivo.
- Al finalizar se descarga automáticamente un resumen CSV con el resultado línea por línea (éxito, error u omitida) y los detalles de cada operación.

#### Nómina de devoluciones: nuevo archivo `carga_tdv_*.csv`
- Al generar la nómina en modo **TXT Normal** se descargan ahora 3 archivos: el `.txt` original para Scotiabank, el `.xlsx` con los datos de la nómina y el nuevo `.csv` con prefijo `carga_tdv_`.
- El CSV contiene las columnas: **ID Solicitud**, **Nombre Cliente**, **RUT**, **Institución Financiera** y **Monto Devolución**.
- Se corrigió la propagación del ID de solicitud desde el diálogo **Agregar desde solicitudes**, asegurando que el `refundId` se transfiera correctamente a la fila de la nómina.
- Si alguna fila no tiene ID de solicitud, el sistema muestra una advertencia al generar el archivo para que el usuario re-agregue la solicitud correctamente.

### Versión 4.4.0 - 2026-09-03

#### Carga manual de cartolas en Conciliación bancaria
- Se habilitó la carga manual de cartolas en **Conciliación** para casos en los que el flujo automático de descarga no esté disponible.
- El usuario puede subir el archivo XML descargado del portal del banco o pegar directamente el contenido XML/JSON entregado por el servicio de cartolas.
- El parser detecta automáticamente el formato, normaliza envoltorios como `result.data.cartola` o `movimientos.movimiento`, y convierte los movimientos a la misma estructura `CartolaData` que usa la conciliación.
- Los movimientos cargados manualmente se mantienen solo en la sesión actual; no se persiste la cartola en el servidor ni en `localStorage`.

#### Control de feature flag para descarga automática de cartolas
- El flujo automático de descarga de cartolas (login bancario, CAPTCHA y polling del trabajo) queda temporalmente oculto tras el flag `AUTO_BANK_DOWNLOAD_ENABLED = false`.
- Esto permite seguir operando la conciliación con carga manual mientras se estabiliza el servicio de descarga automática.
- Para reactivar el flujo automático, cambiar el flag a `true` en `src/pages/Conciliacion/index.tsx`.

### Versión 4.3.9 - 2026-09-01

#### Exportación de monto real de devolución en Excel
- Se agregaron al Excel de **Solicitudes** y **Cierre Mensual** las columnas que reflejan el monto real que se devolverá al cliente una vez confirmado el pago:
  - **Monto Real Devolución**
  - **Fecha Pago Programado**
  - **Fecha Pagada**
- Estas columnas se alimentan del campo `realAmount` de la solicitud y de las fechas registradas en su historial de estados, respondiendo a la pregunta operativa sobre cuándo queda disponible el monto real en la base de datos (a partir del estado **Pago programado**).
- El cambio se aplicó tanto en el diálogo de exportación de **Solicitudes** (`ExportToExcelDialog.tsx`) como en el de **Cierre Mensual**, manteniendo la consistencia entre ambos módulos.

### Versión 4.3.8 - 2026-08-27

#### Modo Análisis en calculadora de devolución
- Se agregó el **Modo análisis** a la calculadora, permitiendo al usuario ingresar manualmente la **tasa del banco** para comparar simulaciones sin modificar la tasa preferencial interna.
- Al activar el modo se precargan automáticamente las tasas vigentes del banco seleccionado; el usuario puede ajustarlas y recalcular en tiempo real.
- Se muestra una tarjeta de comparación con el monto estimado base versus el monto con tasa manual, expresando la diferencia en pesos y porcentaje.
- La tasa preferencial (TDV) se mantiene oculta y protegida: no se despliega en la interfaz ni en el PDF, y no es editable por el usuario.
- El panel de análisis usa un esquema de color ámbar para diferenciarlo visualmente del flujo normal de simulación.

#### Corrección de prima en conciliación CSV para Cesantía
- Se corrigió un error en la conciliación mediante CSV donde las solicitudes de **Cesantía** mostraban la columna **Prima TDV** como "sin dato".
- El problema ocurría porque el sistema intentaba calcular la prima a partir de tasas mensuales, mientras que Cesantía opera con una **prima única total**.
- Ahora el diálogo de conciliación CSV utiliza directamente el campo `primaTotal` de la solicitud emparejada cuando corresponde a una póliza de Cesantía.
- Se actualizó la etiqueta de la prima para mostrar "prima única" en estos casos, alineando la información con el tipo de seguro.

### Versión 4.3.7 - 2026-08-27

#### Análisis de crédito con IA: refinamiento de métricas y tabla de proyecciones
- Se priorizó la **Tasa de Interés Mensual Implícita (Pura)** como indicador principal del análisis, mostrándola en la tarjeta destacada con leyenda explicativa.
- Se reorganizaron las tarjetas de tasas detectadas para mostrar primero la tasa pura, seguida de Desgravamen mensual, Tasa Combinada Mensual y TEA.
- Se agregó la columna **Tasa mensual pura (%)** a la tabla de proyecciones por plazo, resaltada con seminegrita y color de acento.
- Se reordenaron las columnas de proyecciones: Plazo, Tasa mensual pura (%), Cuota mensual estimada ($), Interés acumulado del periodo (%), Costo total acumulado con seguro (%), Total a pagar ($).
- Se mejoró el normalizador de respuestas del webhook para interpretar múltiples variantes de claves (camelCase, snake_case, con/sin %), derivando tasas combinadas y TEA cuando no vienen explícitas.
- Se implementó cálculo por anualidad como fallback para cuota estimada, costo total e interés acumulado cuando la IA no entrega proyecciones completas.

### Versión 4.3.6 - 2026-08-26

#### Actualización masiva de tasas por columna filtrada
- En **Ajustes > Tasas para Cálculo** se agregó la acción de actualización masiva por columna, permitiendo aplicar una nueva tasa a todos los montos visibles tras filtrar por banco.
- Solo se modifican los montos resultantes del filtro activo, reduciendo el riesgo de sobrescribir tasas fuera del conjunto buscado.
- El proceso muestra una barra de progreso persistente, ejecuta las actualizaciones con un límite de concurrencia de 6 llamadas y presenta un resumen de errores si alguna fila falla.
- Se agregó un diálogo de confirmación crítica de dos pasos que exige marcar una casilla de advertencia antes de aplicar la nueva tasa.
- Tras completar la actualización correctamente, el sistema redirige automáticamente a `/ajustes?tab=tasas` para reflejar los cambios sin perder la sección activa.

#### Sincronización de la pestaña activa en Ajustes
- La página de **Ajustes** sincroniza ahora su pestaña activa con el parámetro `?tab=` de la URL, permitiendo recargar o regresar sin perder la sección seleccionada.

### Versión 4.3.5 - 2026-08-26

### Versión 4.3.4 - 2026-08-25

#### Corrección de superposición en certificados de cobertura Desgravamen
- Se corrigió un problema visual en la generación de certificados de cobertura **Desgravamen** (Póliza 353) donde los textos de las notas legales se sobreescribían con sus respectivos títulos "Nota 1:", "Nota 2:" y "Nota 3:".
- Se ajustó el generador PDF (`bancoChilePdfGenerator.ts`) para meder el ancho del título en negrita y desplazar la primera línea del cuerpo de la nota, evitando la superposición y manteniendo la alineación en líneas siguientes.
- El fix aplica exclusivamente a la página 3 del certificado, asegurando que el resto del documento conserve su formato legal vigente.


### Versión 4.3.2 - 2026-08-20

#### Visualización del monto recalculado en listados
- En **Solicitudes**, **Call Center** y **Cierre Mensual**, el monto mostrado en la columna **Monto estimado** ahora prioriza el valor recalculado de la solicitud cuando existe (`recalculatedSnapshot.totalAmountCLP` o el total del snapshot de recálculo).
- Si no hay recálculo, se sigue mostrando el monto original de la simulación (`estimatedAmountCLP`), manteniendo la consistencia con el dato histórico.
- Se agregó un chip **"Recalc."** junto al monto cuando proviene del recálculo, con un tooltip que compara el monto simulado versus el monto recalculado para mayor transparencia del operador.
- El cambio se aplicó a la tabla de escritorio, tarjetas móviles y ordenamiento por monto en los tres módulos, sin agregar columnas adicionales.

### Versión 4.3.3 - 2026-08-21

#### Gestión de permisos de Cierre Mensual
- Se agregó **Cierre Mensual** (`/cierre-mensual`) como página gestionable en **Roles y permisos**.
- La clave del backend para controlar su visibilidad es `CIERRE`, alineada con el valor entregado por el servicio de login en el campo `pages`.
- El acceso al ítem de menú lateral ahora depende exclusivamente de que el rol del usuario incluya la página `CIERRE` en su lista de permisos.

#### Sincronización de permisos con el backend al cargar la aplicación
- Se corrigió un problema por el cual el menú lateral mostraba páginas a las que el usuario ya no tenía permiso, porque la sesión previa estaba cacheada en `localStorage`.
- Al iniciar la aplicación se ejecuta ahora una sincronización obligatoria del rol y las páginas permitidas contra el backend, priorizando siempre la respuesta más reciente del servidor sobre los datos locales.
- El servicio `authService` expone `extractPagesStrict` para descartar páginas desconocidas o no autorizadas y actualizar el objeto de usuario con los permisos vigentes.

#### Cálculo unificado de Prima Total en conciliación manual
- Se centralizó el cálculo de **Prima Total** para Cesantía en la utilidad `resolvePrimaTotal()` (`src/lib/primaTotalUtils.ts`), asegurando que el diálogo de conciliación manual use la misma fórmula que el detalle de la solicitud.
- Para solicitudes de Cesantía pura, la prima total ahora se calcula directamente sobre el **saldo insoluto confirmado** multiplicado por la tasa Cesantía TDV y el número de cuotas restantes, sin depender del `newMonthlyPremium` del snapshot (que podía quedar desactualizado tras la simulación inicial).
- Se eliminó la descomposición "prima mensual × cuotas" del resumen de conciliación para Cesantía pura, evitando confusiones cuando el valor mensual no refleja el cálculo final con el saldo confirmado.
- El cambio elimina la discrepancia observada entre el diálogo de conciliación y la vista de detalle para solicitudes con recálculo de saldo.

### Versión 4.3.1 - 2026-08-18

#### Archivo de altas Desgravamen: plan por saldo insoluto en columna L
- En la generación del archivo de altas **CIA Desgravamen** (disponible en **Cierre Mensual** y **Solicitudes**), el campo **Codigo_producto** (columna L) ahora refleja el plan correspondiente según el saldo insoluto de la solicitud.
- Se reutiliza la misma lógica de planes del certificado de cobertura **Póliza 353**:
  - **Plan 1:** saldo insoluto ≤ $20.000.000
  - **Plan 2:** $20.000.001 – $60.000.000
  - **Plan 3:** $60.000.001 – $100.000.000
  - **Plan 4:** $100.000.001 – $150.000.000
- Anteriormente la columna L devolvía `342` o `344` únicamente discriminando por el tope de $20.000.000; ahora el valor entregado es textual (`Plan 1`, `Plan 2`, `Plan 3`, `Plan 4`) y se alinea con la clasificación del certificado de cobertura.

#### Cierre Mensual disponible en menú principal
- Se removió el badge **"En desarrollo"** del ítem **Cierre Mensual** en el menú lateral; el módulo ahora aparece como opción activa para los usuarios con permiso correspondiente.

### Versión 4.3.0 - 2026-08-14

#### Nuevo módulo Cierre Mensual
- Se creó el módulo **Cierre Mensual** (`/cierre-mensual`) como clon independiente de la página de Solicitudes, destinado a operaciones de cierre y reportes mensuales.
- Incluye su propia navegación, listado filtrable, detalle de solicitud y generación de archivos de altas, separado de la operación diaria de Solicitudes.

#### Archivo de altas CIA para Cesantía
- En **Cierre Mensual** se agregó el botón **Altas CIA Cesantía**, separado del flujo de Desgravamen, con validaciones y columnas propias.
- El archivo Excel sigue el formato Southbridge de 26 columnas, incluyendo datos del asegurado, crédito, prima bruta, descuentos, comisiones y prima neta.
- Se agregó un campo **Valor UF del día** con carga automática desde el servicio público `findic.cl` y fallback de 4 días hacia atrás; el usuario puede refrescar o digitar el valor manualmente.
- El diálogo separa claramente los **datos personales del cliente** (sexo, dirección, comuna, región) de los **datos del crédito** (valor cuota actual), evitando confusiones al completar la información.
- La **región** se mantiene como campo opcional; las solicitudes con todos los campos obligatorios completos se resaltan en verde con el badge **"Datos completos"**.
- La columna **"Tasa* credito"** se conserva en el archivo generado, pero se deja vacía para mantener el orden esperado del formato.

#### Persistencia de datos personales en certificados de cobertura
- Al confirmar y descargar un certificado de cobertura (Desgravamen o Cesantía), el sistema guarda automáticamente en el snapshot los campos personales: **sexo**, **dirección**, **comuna** y **cuota actual**.
- La actualización se realiza mediante `PATCH /api/v1/refund-requests/:publicId/personal-information` antes de generar o subir el PDF, asegurando que el certificado refleje la información más reciente.
- El flujo fue sincronizado entre **Solicitudes** y **Cierre Mensual** para mantener consistencia en ambas rutas.

#### Precarga de datos en archivo de altas
- Al abrir el diálogo de generación de altas en **Cierre Mensual**, el sistema precarga automáticamente desde cada solicitud: **sexo**, **dirección**, **comuna**, **región**, **número de póliza**, **código de crédito** y **valor cuota actual**.
- Los datos se sincronizan concurrentemente con el backend (hasta 5 workers) y se muestra un indicador de progreso mientras se completan las consultas.
- La región es el único campo opcional; las solicitudes completas se destacan en verde con el badge **"Datos completos"**.

#### Cambio de estado a Documentos recibidos para Cesantía
- En el detalle de solicitud, la transición a **Documentos recibidos** ahora solicita únicamente el **valor cuota actual del crédito** para solicitudes de tipo **Cesantía** o **Ambos**.
- El campo **tasa del crédito** se eliminó de la solicitud de datos en este cambio de estado y ya no se persiste.
- Para solicitudes de **Desgravamen** estos campos no se muestran ni se requieren.
- El valor de la cuota se guarda vía `PATCH /personal-information` antes de ejecutar el cambio de estado.

### Versión 4.2.9 - 2026-08-12

#### UX de tasas de desgravamen en Ajustes
- Se rediseñó la sección **Desgravamen** de **Tasas para Cálculo** (`/ajustes`) para reducir la complejidad de lectura de la matriz bancaria.
- Los bancos ahora se presentan como una **lista de acordeones**; solo el primero se expande por defecto y el resto permanece colapsado.
- Se agregó un **buscador de bancos** y un **selector global de tramo de edad** (18–55 / 56+) que aplica a toda la lista.
- Dentro de cada banco se incluye un **resumen** con cantidad de montos, plazos y rango de tasas, además de un buscador de monto y paginación configurable (10/20/50 montos por página).
- Se mantuvo el flujo de confirmación crítica antes de guardar cambios en cualquier celda de la matriz.

### Versión 4.2.8 - 2026-08-06

#### Conciliación bancaria: descarga asíncrona con CAPTCHA de Scotiabank
- Se reemplazó el flujo de descarga de cartolas Scotiabank por un **trabajo asíncrono con polling** (`/api/v1/bank/download-xml-cartola` y `/api/v1/bank/download-jobs/:jobId`).
- El backend ahora inicia una sesión bancaria en segundo plano que puede solicitar un **código CAPTCHA** antes de entregar los movimientos.
- El frontend muestra un diálogo modal de validación con la imagen del CAPTCHA, campo de texto y confirmación explícita para cancelar, ya que abandonar invalida el trabajo bancario.
- Se agregó un indicador visual de progreso y un mensaje de espera durante el polling, dado que la descarga puede demorar entre 1 y 2 minutos.
- El usuario debe presionar el botón **«Traer actividad»** para iniciar la descarga; la página ya no ejecuta la búsqueda automáticamente al aterrizar.

#### Conciliación bancaria: pre-llenado automático del CAPTCHA mediante OCR
- Se integró el servicio externo de OCR `https://gary-tester.app.n8n.cloud/webhook/image-ocr` para detectar el texto de la imagen CAPTCHA de Scotiabank y pre-cargarlo en el campo de entrada.
- El servicio `captchaOcrService.ts` envía la imagen base64 (Data URL) y el `mimeType` al webhook, sin utilizar el JWT de la aplicación ya que es un servicio de terceros.
- El hook `useCartolaJob` lanza la resolución OCR en paralelo cuando llega un estado `WAITING_CAPTCHA` con imagen, e ignora respuestas tardías de imágenes anteriores.
- El diálogo `CartolaCaptchaDialog` muestra el estado de detección, pre-carga el código sin pisar lo que el usuario ya escribió manualmente, y pide verificación antes de continuar.
- Si el OCR falla o retorna vacío, el flujo continúa normalmente y el usuario ingresa el código a mano.

## Versión 4.2.7

### Versión 4.2.7 - 2026-08-05

#### Calculadora: nuevo Tramo 4 en tasa preferencial TDV
- Se actualizó `obtenerTasaPreferencialTDV()` (`calculadoraUtils.ts`) para incorporar el **Tramo 4** de la Póliza 353 en el cálculo de la prima preferencial Te Devuelvo:
  - **Tramo 1** (sin cambios): saldo ≤ $20.000.000 → 0,34‰ (18–55) | 0,44‰ (56–64).
  - **Tramo 2** (sin cambios): $20.000.000 < saldo ≤ $60.000.000 → 0,44‰ (todas las edades).
  - **Tramo 3** (acotado): $60.000.000 < saldo ≤ $100.000.000 → 0,44‰ (18–55) | 0,50‰ (56–64).
  - **Tramo 4** (nuevo): saldo > $100.000.000 → 0,88‰ (18–55) | 1,00‰ (56–64).
- Antes de este cambio, todo saldo sobre $60M caía en el Tramo 3; ahora los créditos sobre $100M aplican la tasa del Tramo 4, alineando la calculadora y el detalle de solicitudes (`snapshotPremiums`) con las tasas del certificado de cobertura Póliza 353.
- Se verificaron los casos borde ($60.000.001, $100.000.000 y $100.000.001) para asegurar la asignación correcta de tramo.

#### Presentación: tasas preferenciales en por mil (‰)
- Las tasas preferenciales de **desgravamen TDV** y **cesantía TDV** ahora se muestran con el símbolo **por mil (‰)** en lugar de porcentaje (%), ya que son tasas mensuales por mil sobre el saldo insoluto:
  - Calculadora: etiquetas de tasa preferencial en el detalle del cálculo y en el PDF descargable.
  - Detalle de solicitud: "Tasa preferencial TDV" y tasa de cesantía en el desglose de primas.
- La **tasa banco de desgravamen se mantiene en %** (ej: 5,6376%), ya que representa la prima única como fracción del monto total del crédito, no una tasa mensual por mil.
- El cambio es solo de presentación: los factores de cálculo (ej: 1,00‰ = 0,001) no se modificaron.

### Versión 4.2.6 - 2026-08-04

#### Certificado de cobertura Póliza N° 353 (reemplaza a Póliza 347)
- Todos los certificados de desgravamen nuevos (flujo individual y procesos masivos) se emiten ahora bajo la **Póliza Colectiva N° 353** (POL 2 2015 0573), reemplazando por completo a la Póliza 347. La vigencia se mantiene: 04/05/2026 al 03/05/2029.
- Nueva configuración `pol353Config` con **4 planes** de capital asegurado: se agrega el **Plan 4** para saldos insolutos entre $100.000.001 y $150.000.000 (TBM 0,8800 para 18–55 años y 1,0000 para 56–65 años), elevando el capital máximo asegurable a $150.000.000.
- Se actualizaron las carátulas y cuerpos del certificado (Banco de Chile, Chevrolet SF y genérico): tabla de tasas con 4 planes, tabla de capitales por plan, y comisiones de cobranza e intermediación con columna Plan 4 (cobranza Plan 4 igual a Plan 3: 38,21% + IVA / 34,93% + IVA; intermediación 15% + IVA en todos los planes).
- Nueva firma compuesta de Augustar (timbre circular + firma manuscrita C. Nieto) aplicada en la sección de firmas del certificado; se ajustó el encuadre para preservar su proporción original.
- Se eliminó el generador legacy en desuso de la Póliza 344 (`generatePrimePDF`, ~1.100 líneas muertas) y toda la configuración de la Póliza 347.

#### Valor mínimo de devolución (mínimo valor de simulación)
- Nueva sección **Valor mínimo de devolución** en `/ajustes` que administra el monto mínimo a partir del cual una simulación genera devolución. La configuración se persiste en el servidor (`/policy-minimum-value`) y solo permite **una configuración activa o inactiva** (se eliminaron los botones de crear/eliminar una vez existe el registro).
- El servicio `policyMinimumValueService` expone validación pública (`POST /policy-minimum-value/validate`), listado y CRUD administrador; el hook `usePolicyMinimumValueConfigs` gestiona la caché en React Query.
- En **Solicitudes** y **Call Center** se agregó el toggle **Filtrado por mínima devolución**: al activarlo se consulta el mínimo vigente y se envía como parámetro `minimumEstimatedAmountCLP` al endpoint `search-by-updated-at`, filtrando las solicitudes cuyo monto estimado no alcanza el mínimo.
- En **Call Center** el filtro es **obligatorio y siempre activo**: el toggle arranca prendido, no se puede apagar y la primera búsqueda al cargar la página siempre se ejecuta con el mínimo aplicado.
- Sección de **Test Playground** en Ajustes que permite probar un valor y previsualizar el mensaje exacto que se mostrará en el portal Te Devuelvo cuando la devolución queda bajo el mínimo.
- Si el servicio de mínimo retorna `404` (sin configuración), las búsquedas se ejecutan sin el parámetro, preservando el comportamiento anterior.

#### Validación con IA (configuración server-backed)
- Se migró la configuración de validación con IA desde `localStorage` a un **servicio backend** (`/ai-image-validation`), con dos flags globales: `imageValidationEnabled` (validación de cédula) y `docsValidationEnabled` (validación de documentos de crédito tipo *Otros*).
- El servicio `aiImageValidationService` y el hook `useAiValidationConfig` exponen la consulta pública (`publicFetch`) y la actualización administradora (`authenticatedFetch`, rol ADMIN) con **guardado optimista por campo** y reversión automática si el `PATCH` falla.
- Nueva sección **Validación con IA** en `/ajustes` con tarjetas independientes por flag, estado visual (activada/desactivada), indicador de guardado por interruptor y aviso de revisión manual cuando un flag está apagado.
- En el **cambio de estado a Documentos recibidos** (Detalle de solicitud), los flags ahora se leen del servidor en tiempo real: si `imageValidationEnabled` está activo se ejecuta la validación visual de la cédula, y si `docsValidationEnabled` está activo se valida sobre los documentos de tipo *Otros*; el operador puede continuar bajo su responsabilidad si el resultado no es concluyente.

### Versión 4.2.5 - 2026-07-30

#### Gestión de tasas para cálculo en vivo (Ajustes)
- Se reemplazó el uso de los archivos JSON estáticos (`tasas_cesantia_banco.json`, `tasas_cesantia_te_devuelvo.json`) por un servicio backend dedicado para obtener tasas de cesantía y desgravamen.
- Nueva sección **Tasas para Cálculo** en `/ajustes` (antes *Tasas de referencia*) que permite visualizar, editar y mantener los tramos de cesantía y la matriz de tasas de desgravamen de forma centralizada.
- El servicio `ratesService` normaliza las respuestas del backend, gestiona caché en memoria y `localStorage`, y expone hooks (`useRates`) para consumo en la calculadora y el desglose de primas.
- La calculadora y el desglose de seguros ahora obtienen las tasas en tiempo real desde el servicio, manteniendo un fallback a los JSON locales cuando no hay conectividad.
- Los cambios de tasas son inmediatamente aplicados a la simulación de devoluciones tanto en el portal **Te Devuelvo** como en la **Calculadora interna**.

#### Confirmación de ediciones críticas de tasas
- Antes de guardar cualquier modificación a tramos de cesantía o celdas de desgravamen, el sistema muestra un diálogo de confirmación con:
  - Diferencia visual (antes/después) de los valores modificados.
  - Aviso explícito del impacto inmediato en el portal público y la calculadora interna.
  - Checkbox obligatorio de reconocimiento para habilitar el botón **Aplicar cambio**.
- Esta mejora reduce el riesgo de modificar valores sensibles que afectan el cálculo de devoluciones en producción.

#### Simplificación de matriz de desgravamen
- Se eliminó la funcionalidad **Eliminar matriz** de la sección de tasas de desgravamen, manteniendo solo la edición de celdas existentes.
- Se limpiaron mutadores y métodos del servicio que ya no son necesarios.

### Versión 4.2.4 - 2026-07-24

#### Calculadora: actualización de tasas Banco de Chile
- Se actualizaron las tasas de cesantía para **Banco de Chile** en los archivos JSON de tasas (`tasas_cesantia_banco.json` y `tasas_formateadas_te_devuelvo.json`).
- El nuevo valor homologado para Banco de Chile es **0,00189 mensual** para todos los tramos, alineando el cálculo con la condición comercial vigente.
- La calculadora utiliza estas tasas directamente desde el JSON local, por lo que la simulación de devolución para clientes de Banco de Chile refleja inmediatamente la nueva tasa sin requerir cambios adicionales en el código.

### Versión 4.2.3 - 2026-07-23

#### Altas CIA: folio real de certificado en exportación
- En la generación del archivo Excel de **Altas CIA** (`GenerateExcelDialog`), la columna **"Número del certificado (Folio)"** ahora usa el `nroFolio` real de la solicitud en lugar de un identificador interno.
- Antes de generar el archivo, el frontend obtiene/assigna el folio de cada solicitud seleccionada vía `refundAdminApi.assignFolio` (ejecutado en paralelo).
- Si una solicitud no puede obtener folio, se detiene la generación y se notifica al usuario para evitar enviar registros sin certificado.
- Este cambio alinea el archivo de altas con el folio generado por el backend y visibilizado en el certificado de cobertura.

#### Exportación Excel: corrección del total de registros exportados
- Se corrigió la exportación a Excel de **Solicitudes** (`ExportToExcelDialog` / `useExportAllRefunds`) que exportaba solo 70 registros en lugar de todos los filtrados en la lista (por ejemplo, 478).
- El hook ahora detecta el `pageSize` real devuelto por el backend y calcula la cantidad correcta de páginas a consultar.
- Se unificó el endpoint de exportación con el endpoint del listado filtrado por fecha de actualización (`search-by-updated-at`), garantizando que el archivo contenga exactamente los mismos registros que se visualizan en la UI.
- Este ajuste evita discrepancias entre el contador del botón y el contenido final del Excel.

### Versión 4.2.2 - 2026-07-23

#### Conciliación CSV: desambiguación por póliza en abonos individuales y a nivel de movimiento
- Se corrigió la validación **Coincidencia duplicada en sistema** en los dos flujos de conciliación CSV (a nivel de movimiento y abonos individuales).
- Cuando varias solicitudes comparten el mismo **número de crédito** (por ejemplo, una solicitud de desgravamen y otra de cesantía sobre el mismo crédito), el sistema ahora las desambigua usando el número de **póliza** (`poliza`) del CSV.
- El backend expone `nroPoliza` en la estructura de solicitudes pendientes para permitir esta comparación.
- Si el CSV no trae póliza o no es suficiente para desambiguar, se mantiene el mensaje de advertencia indicando al usuario que agregue la columna o concilie manualmente.
- Esta mejora reduce falsos positivos de duplicados y permite conciliar masivamente operaciones que agrupan ambos seguros.

#### Conciliación CSV: cálculo real de devolución y transición forzada a Pago Programado
- El wizard de conciliación CSV a nivel de movimiento ya no guarda el monto informado en la planilla directamente como `realAmount`.
- Ahora se calcula la **devolución real** como: `monto CSV − (prima mensual TDV × cuotas pendientes confirmadas)`.
- La tabla de vista previa despliega el desglose completo: **Abono CSV**, **− Prima TDV** y **Monto real** resaltado, para que el usuario revise el valor antes de confirmar.
- Al confirmar, cada solicitud pasa a estado **Pago Programado** enviando `force: true` en el `PATCH`, permitiendo la transición directa desde **Ingresada** sin depender de las validaciones normales del flujo de estados.
- El monto real calculado se guarda en el snapshot y se registra en el historial de la solicitud.

#### Conciliación manual: UX para movimientos totalmente conciliados y scroll independiente
- Al abrir un movimiento bancario ya conciliado (disponible < 1 % del abono, cubriendo residuos por redondeo de primas), la sección **Agregar solicitud** y el panel de selección se ocultan automáticamente.
- El listado de solicitudes confirmadas (Pago Programado) ocupa todo el alto disponible del diálogo e incluye un **scrollbar** para revisar cualquier cantidad de solicitudes sin que el contenido se corte.
- El footer muestra el mensaje **"Movimiento totalmente conciliado"** y solo presenta el botón **Cerrar**, eliminando las acciones de borrador y confirmación que no aplican en este estado.
- Para movimientos parcialmente conciliados, la sección de confirmadas conserva una altura máxima controlada (`max-h-[40vh]`) para mantener el resto del formulario visible.

### Versión 4.2.1 - 2026-07-15

#### Accesos por página desde el login
- El servicio de login ahora retorna la lista `pages` asociada al rol del usuario; el frontend la utiliza para filtrar las opciones de menú y proteger el acceso a rutas.
- Se agregó el helper `firstAllowedRoute` en `src/lib/pageAccess.ts` para redirigir al usuario a la primera página permitida tras autenticarse.
- `AppSidebar` filtra dinámicamente sus ítems según `user.pages`; las rutas protegidas (`ProtectedRoute` y `AdminRoute`) bloquean el acceso a páginas no autorizadas y redirigen a la primera disponible.
- Se mantiene compatibilidad con tokens que no incluyan `pages`, usando como fallback el comportamiento anterior basado en email/rol.

### Versión 4.2.0 - 2026-07-14

#### Conciliación individual (CSV): scroll para listas largas
- Se corrigió el diálogo de **Conciliación CSV para Abonos Individuales** para que genere un scrollbar cuando el listado de solicitudes a conciliar supera la altura de la pantalla.
- Se ajustó el `DialogContent` a una altura fija (`h-[92vh]`) con layout flex, permitiendo que la tabla interna ocupe el espacio disponible y el usuario pueda revisar todas las filas sin que el contenido se corte.
- Se mantiene el encabezado del wizard y los botones de acción siempre visibles mientras se navega por el listado.

### Versión 4.1.9 - 2026-07-14

#### Conciliación: borradores de conciliación manual e indicador en tabla
- Los borradores de conciliación manual se persisten automáticamente en `localStorage` bajo la clave del número de documento del movimiento bancario (`documentoNumero`).
- Al reabrir un movimiento se restauran las solicitudes previamente agregadas, incluso si el usuario cerró el diálogo o la sesión, sin perder la relación entre el abono y las solicitudes seleccionadas.
- Se agregó el badge **Borrador** en la tabla de movimientos de `/conciliacion` para resaltar los abonos que tienen un borrador guardado.
- El botón de acción de estos movimientos cambia a **Ver / editar** con variant `outline` para indicar que ya existe una asociación en progreso.
- El borrador se limpia automáticamente solo tras confirmar la conciliación (transición a `payment_scheduled`).

### Versión 4.1.8 - 2026-07-14

#### Conciliación: modo manual único
- Se eliminó la opción **Conciliación CSV para Abonos Individuales** del header de la página `/conciliacion`.
- Se eliminó del menú de cada movimiento la opción **Conciliar mediante CSV**, dejando solo **Conciliar manualmente** (o **Ver / editar** cuando el movimiento ya tiene vinculaciones).
- Los componentes y servicios de conciliación CSV permanecen en el proyecto pero no se exponen en la UI actual, centralizando la operación en el flujo manual de asociación de solicitudes a abonos bancarios.

### Versión 4.1.7 - 2026-07-11

#### Conciliación — corrección de transiciones y mejora de trazabilidad
- **Fix de identificador en cambios de estado:** los flujos de conciliación por CSV (masivo e individual) ahora envían el `publicId` de la solicitud (`TDV-...`) en el `PATCH` de cambio de estado, en lugar del `_id` interno de MongoDB. Esto corrige los errores 404 al intentar programar el pago desde la conciliación.
- **Transición directa Ingresado → Pago Programado:** se agrega el flag `force: true` en el cuerpo del `PATCH` para permitir la transición forzada durante el proceso de conciliación CSV, ya que el monto real ya fue validado contra el abono bancario.
- **Diagnóstico más claro para solicitudes no encontradas:** en la conciliación individual, cuando una fila no encuentra coincidencia local, se consulta al backend por `numero_operacion`. El mensaje ahora distingue entre:
  - Solicitud que **no existe** en el sistema.
  - Solicitud que **existe pero está en otro estado** (se muestra su `publicId` y estado actual para resolución manual).
- **Renombrado de acción:** el botón de header pasó de **"Conciliar por CSV"** a **"Conciliación CSV para Abonos Individuales"** para reflejar con mayor claridad el alcance de la funcionalidad.

### Versión 4.1.6 - 2026-07-11

#### Conciliación individual (CSV) — devolución real por cliente
- Nuevo botón **"Conciliar por CSV"** en el header de Conciliación que abre un wizard global independiente del movimiento seleccionado.
- El CSV usa la misma plantilla (`nombre_cliente, rut, numero_operacion, poliza, monto`) pero ahora **`monto` = abono bancario**.
- Por cada fila el sistema:
  - Busca la solicitud en estado **Ingresada** por `numero_operacion`.
  - Busca el/los abono(s) del rango cargado cuyo monto coincida con el `monto` del CSV; si hay más de uno el usuario elige desde un selector con fecha y saldo.
  - Calcula la **devolución real** como `abono − (newMonthlyPremium × confirmedRemainingInstallments)`; si el resultado es ≤ 0 la fila se bloquea.
- Aprobación explícita por fila. Al aplicar, la solicitud pasa a **Pago Programado** con la devolución real guardada como `realAmount` y registro en el historial (`Conciliación CSV individual — abono {doc} · devolución {monto} = abono − prima total`).
- Validación dura de saldo: la suma por movimiento no puede superar el saldo disponible del abono.
- Tolerante a fallos: si el estado se actualiza pero el link al movimiento falla, la fila queda en **"Estado actualizado sin asociar"** con banner explicativo.

### Versión 4.1.5 - 2026-07-10

#### Conciliación por CSV — cambio de estado + monto real
- El wizard de conciliación mediante CSV ahora, además de asociar la solicitud al movimiento bancario, **pasa la solicitud a estado *Pago Programado*** y guarda el **monto informado en el CSV como monto real de devolución** (`realAmount`), registrando la transición en el historial de la solicitud (nota: `Conciliación CSV — movimiento {docNumero} ({fileName})`).
- Nueva tabla de vista previa:
  - **Checkbox por fila** (y "seleccionar todas") para aprobar explícitamente qué solicitudes se procesan.
  - Columna **Solicitud** con `publicId` + nombre matcheado.
  - Columna **Estimado sistema** vs **Monto CSV** con **Δ** absoluto y porcentual (indicativo, no bloqueante).
- **Validación dura**: la suma de los montos aprobados no puede superar el abono disponible del movimiento; si se supera, el botón queda deshabilitado y se muestra alerta.
- Botón de acción renombrado a **"Aplicar N y programar pago"** para transparentar el efecto.
- Confirmación con detalle explícito de qué se guardará y cómo cambia el estado.
- **Flujo tolerante a fallos**: el proceso itera solicitud a solicitud (barra de progreso "N/M"); si el `PATCH` de estado falla, la fila queda `apply_error` y se continúa. Si todos los cambios de estado pasan pero el link al movimiento falla, las filas quedan en un nuevo estado **"Estado actualizado sin asociar"** con banner explicativo en el paso Resultado, indicando resolverlas manualmente.
- Se invalidan las cachés de `refund-admin-search` y `refund` para reflejar el cambio de estado en la Lista de Solicitudes al cerrar el diálogo.

### Versión 4.1.4 - 2026-07-08

#### Administración de roles y permisos (Ajustes)
- Nueva sección **Roles y permisos** dentro de `/ajustes` (grupo *Accesos*) que permite **crear, editar y eliminar** los perfiles de acceso disponibles en la plataforma.
- Cada rol define: nombre, descripción y las páginas de la plataforma a las que tendrá acceso (selección desde las 11 páginas disponibles).
- **Roles del sistema** (`Administrador` y `Call Center`) quedan marcados como *Sistema*: solo se puede editar su descripción, no se pueden renombrar ni cambiar sus páginas, ni eliminarse.
- **No se puede eliminar** un rol con usuarios asignados; tooltip explica el motivo.
- Cada tarjeta muestra la cantidad de usuarios asignados con enlace directo a `/usuarios`.
- Validaciones en el diálogo: nombre obligatorio, único, ≤ 40 caracteres, al menos una página seleccionada. Atajos *Todas* / *Ninguna*.

#### Integración con Administración de usuarios
- El selector de rol en el panel *Crear/Editar usuario* se alimenta dinámicamente de los roles configurados. Los roles del sistema se marcan con el sufijo *· sistema*.
- Enlace **"Administrar roles →"** junto al selector para navegar a Ajustes.
- Filtro de rol, badges, diálogo *Cambiar rol* y detalle del usuario consumen los roles dinámicos.
- Regla actualizada: el usuario autenticado no puede reducir su propio nivel de acceso (aplica a cualquier rol con acceso completo).
- Advertencias al cambiar de rol calculadas dinámicamente según las páginas del rol destino.
- `RoleAccessInfo` maneja el caso de un rol eliminado sin romper la UI.

#### Arquitectura
- Nueva capa `rolesStore` (`src/pages/Ajustes/services/rolesStore.ts`) con estado en memoria y `useSyncExternalStore` — punto único a reemplazar por API real.
- `RoleV2` ampliado a `string` para admitir roles personalizados; los IDs de sistema (`ADMIN`, `CALLCENTER`) siguen siendo estables.
- **Pendiente:** persistir roles en backend, aplicar las páginas habilitadas del rol real sobre `AppSidebar`, `ProtectedRoute` y `AdminRoute`.

### Versión 4.1.3 - 2026-07-08

#### Nueva página Administración de usuarios (interfaz con datos simulados)
- Se rediseñó por completo la página `/usuarios` con el título **"Administración de usuarios"** y se orientó a los dos roles disponibles en esta etapa: **Administrador** (acceso completo a la plataforma) y **Call Center** (acceso exclusivo al módulo Call Center).
- Encabezado con descripción, botón principal **Crear usuario** y 5 KPIs: Total, Activos, Inactivos, Administradores y Call Center.
- Buscador por nombre o correo, filtros por rol y estado (Activo / Inactivo / Invitación pendiente), botón para limpiar filtros y contador de resultados. Filtrado 100% local.
- Listado responsivo: **tabla** en escritorio (Nombre, Correo, Rol, Estado, Último acceso, Fecha de creación, Acciones) y **tarjetas** en dispositivos móviles con rol y estado destacados en la parte superior.
- Acciones por usuario en menú contextual: **Ver detalle, Editar, Cambiar rol, Activar/Desactivar, Reenviar invitación** (solo pendientes) y **Eliminar**. Confirmaciones para acciones destructivas.
- Restricciones del usuario autenticado (mockeado): no puede eliminarse, desactivarse ni degradar su propio rol a Call Center. Se representan con acciones deshabilitadas y tooltips explicativos.
- Panel lateral **Crear/Editar** con secciones *Información del usuario* y *Configuración de acceso*. Al seleccionar un rol se muestra en vivo una explicación (**Acceso completo** vs **Acceso limitado**) con la lista de páginas habilitadas y restringidas.
- Cambio de rol en edición muestra advertencia contextual y requiere confirmación explícita. Diálogo dedicado **Cambiar rol** con las mismas explicaciones y advertencias.
- Panel lateral **Detalle del usuario** con datos personales, nivel de acceso, páginas habilitadas/restringidas y timeline simulado de actividad (creación, cambios de rol, activaciones/desactivaciones, reenvíos de invitación).
- Validaciones: nombre, apellido, correo (formato y unicidad), rol y estado obligatorios; mensajes de error inline y botón principal deshabilitado con errores.
- Notificaciones (`sonner`) para cada acción exitosa. Estados vacíos y skeleton listos para cuando se conecte al backend.
- **Alcance:** solo capa visual con datos simulados en memoria. No se implementa autenticación real, invitaciones por correo, protección de rutas ni matriz editable de permisos. Ninguna otra página del sitio fue modificada.
- **Componentes creados:** `UsersStats`, `UsersFilters`, `UsersTable`, `UsersMobileList`, `UserFormSheet`, `UserDetailsSheet`, `ChangeRoleDialog`, `DeleteUserConfirm`, `RoleAccessInfo`, `UserRowActionsV2`, `StateRoleBadges`. Store simulado en `useMockUsers`. Definición de accesos por rol centralizada en `constants/roleAccess.ts` (punto único a reemplazar cuando existan permisos reales).
- **Pendiente para siguiente etapa:** reemplazar `useMockUsers` por servicio real, alimentar el usuario actual desde `AuthContext`, invitaciones reales, persistencia backend y aplicación real de las restricciones de rol en `AppSidebar`, `ProtectedRoute` y `AdminRoute`.

### Versión 4.1.2 - 2026-07-07

#### Conciliación bancaria masiva por CSV
- Nueva acción **"Conciliar mediante CSV"** disponible en cada movimiento bancario de la página `/conciliacion`, junto al botón de conciliación manual (menú desplegable).
- Diálogo con flujo de tres pasos: **carga** (drag & drop o selector, plantilla descargable), **vista previa** con validaciones estructurales y cruce contra las solicitudes reales en estado *Pago programado*, y **resultado** con resumen por estado y descarga del CSV de conciliación.
- La llave de cruce es el **número de operación** (`calculationSnapshot.nroCredito`). El procesamiento agrupa todas las coincidencias válidas en una única llamada transaccional al backend (`POST /bank/reconciliation`).
- Estados soportados por fila: *Conciliada*, *No encontrada*, *Duplicada en CSV*, *Coincidencia duplicada en sistema*, *Ya conciliada*, *Asociada a otro movimiento*, *Error de formato*, *Error al aplicar*.
- Validaciones: extensión `.csv`, tamaño ≤ 5 MB, hasta 5.000 filas, columnas obligatorias (`nombre_cliente, rut, numero_operacion, poliza, monto`), monto numérico > 0, número de operación no vacío y tratado como texto (conserva ceros iniciales).
- Historial local por movimiento (últimas 20 cargas): archivo, fecha, usuario, totales y detalle descargable. Preparado para migrar a un endpoint dedicado.
- Acciones posteriores al procesamiento: **Descargar resultado**, **Reintentar solo errores**, filtrar la tabla por estado y cerrar sin perder el historial.

### Versión 4.1.1 - 2026-07-07

#### Corrección de cálculo de montos en solicitudes AMBOS (desgravamen + cesantía)
- Se ajustó el cálculo de la prima de cesantía en el desglose de solicitudes **AMBOS** para usar el **saldo insoluto** (`averageInsuredBalance`) en lugar del monto total del crédito.
- Esto alinea los valores mostrados con la **simulación** y la **calculadora**, corrigiendo montos inflados en solicitudes que aún no firman mandato.
- Se aplicó el **margen de seguridad** a la devolución individual de cada seguro, reflejando el monto real ofrecido al cliente.

### Versión 4.1.0 - 2026-07-03

#### Operación: vista optimizada para mobile y pipeline operativo
- Se reestructuró la página `/operacion` para ofrecer una experiencia óptima en dispositivos móviles.
- La pestaña **Resumen** adapta sus KPI cards a pantallas pequeñas: el total se muestra junto al título y el desglose se visualiza en un grid compacto sin scroll.
- La barra de filtros reduce su altura en mobile, oculta etiquetas en botones rápidos y apila los rangos de fecha para evitar desbordamiento.
- Se eliminó la columna **"Aprobadas"** del pipeline operativo, ya que el estado `approved` no se utiliza en el flujo de Operación.
- Se agregó la utilidad CSS `.scrollbar-none` para ocultar scrollbars en navegadores modernos.

#### Nuevo desglose por entidades financieras
- Se agregó `InstitutionBreakdownSheet` en la pestaña **Resumen** de Operación para visualizar el detalle de solicitudes agrupadas por institución financiera.
- Permite ordenar por cantidad de solicitudes, días promedio y solicitudes excedidas.
- Cada institución navega directamente al listado de refunds filtrado por institución y estado.
- Se incluye la opción `hideAvgDays` para ocultar la columna de días promedio cuando el origen de datos no lo permite.

#### Fix: Certificados de cobertura y cartas de corte
- **Certificado de Cesantía**: ahora calcula la fecha de inicio de vigencia a partir de la transición al estado `submitted` ("Ingresada") y el término sumando las cuotas pendientes confirmadas, igual que el certificado de desgravamen.
- **Certificado de Cesantía**: el campo "Nro. Operación" se precarga automáticamente con el `nroCredito` del snapshot de cálculo.
- **Cartas de corte genéricas**: el PDF generado y la previsualización ahora incluyen tres páginas anexas: cédula de identidad legalizada, certificado notarial y certificado conservador de bienes raíces.
- **Cartas de corte genéricas**: `generateCortePdfBlob` se convirtió a función asíncrona para esperar la carga de las imágenes anexas antes de generar el blob que se sube al cliente.

#### Solicitudes: sin filtro de fecha por defecto
- La página `/refunds` (accesible desde **Solicitudes** en el sidebar) ya no aplica un rango de fechas por defecto al cargar.
- Los campos **Desde** y **Hasta** inician vacíos, permitiendo ver el listado completo de solicitudes hasta que el usuario decida aplicar un filtro temporal.

#### Conciliación: UX mejorada y resumen simplificado
- Se eliminó el campo **Saldo diario** del resumen de cuenta porque no era relevante para la reconciliación.
- Se eliminó el bloque **Monto disponible** del resumen (mostraba `$0` permanentemente) y se redujo el grid de `grid-cols-5` a `grid-cols-4`.
- Mientras se ejecuta el servicio de búsqueda de movimientos, el calendario de fechas se bloquea para evitar cambios durante el scrapping.
- Se agregó un mensaje de espera claro y atractivo que indica al usuario que se está ejecutando un proceso de scrapping que puede durar varios segundos.
- La selección de fechas ya no dispara la búsqueda automáticamente: el botón **Actualizar cartola** cambia a **Aplicar rango** cuando se modifican las fechas, y solo al confirmar se ejecuta el servicio.
- Si las fechas no cambian, el botón permite forzar una recarga manual de la cartola.

#### Operación: tabs en mantenimiento excepto Resumen
- En la página `/operacion`, las pestañas **Detalle Financiero**, **Tendencias**, **Cuellos de botella**, **Segmentos** y **Alertas** se bloquean y se marcan con un ícono de mantenimiento.
- Solo la pestaña **Resumen** permanece habilitada y accesible.
- Al pasar el cursor sobre una pestaña bloqueada se muestra un tooltip indicando que la sección está en mantenimiento.
- La pestaña activa mantiene su estilo normal y el resto presenta opacidad reducida para reforzar el estado deshabilitado.

#### Sidebar y login: redirección por rol
- Se quitó el tag **"En desarrollo"** de la opción **Conciliación** en el sidebar; ahora se muestra como módulo en producción.
- Se agregó el tag **"En desarrollo"** a la opción **Dashboard** en el sidebar.
- Al iniciar sesión, el usuario `admin@callcenter.cl` se redirige directamente a `/gestion-callcenter`.
- El resto de los usuarios (incluido el administrador) se redirige directamente a `/operacion` después del login.

### Versión 4.0.2 - 2026-06-24

#### Corrección del estado del Mandato en listados y detalle
- En `Refunds/List`, `Refunds/Detail` y los servicios masivos (`corteBatchService`, `certificadoBatchService`) el mandato ya no depende exclusivamente de `hasSignedPdf`. Ahora se considera **firmado** cuando se cumple cualquiera de estas condiciones provenientes de `listV2`/`search`:
  - `signatureStatus === 'signed'`, o
  - existe `signedPdfUrl`, `signaturePdfKey` o `signedPdfS3Key`, o
  - `hasSignedPdf === true` (fallback legacy).
- El enlace de firma utiliza `experianSignUrl` con fallback a `signUrl`.
- Se agregaron los campos `signatureStatus`, `signatureSignedAt`, `signaturePdfKey`, `signedPdfS3Key`, `experianSignUrl`, `experianGroupId`, `experianDocumentId` y `signatureProvider` al tipo `RefundRequest`.
- Esto resuelve casos donde solicitudes con mandato firmado aparecían como "Pendiente" porque el backend no poblaba `hasSignedPdf` en el payload de la lista.

### Versión 4.0.1 - 2026-06-21

#### Eliminación de avalancha de llamadas a `experian/status`
- Se removieron las consultas masivas e individuales al endpoint `GET/PATCH /refund-requests/{publicId}/experian/status` en Dashboard, Operación (Resumen), Solicitudes, Refunds (List y Detail) y en los servicios de Procesos Masivos (`corteBatchService`, `certificadoBatchService`).
- Ahora el estado del mandato firmado se deriva directamente del campo `hasSignedPdf` que ya entrega `listV2`, evitando cientos de requests adicionales por carga de página.
- Se agregaron `hasSignedPdf`, `signedPdfUrl` y `signUrl` al tipo `Refund` para soportar este flujo sin llamadas extra.
- En el detalle de solicitud, `handleViewMandate` usa primero `signedPdfUrl` del snapshot y solo recurre a `publicFilesApi.getSignedPdfInfo` como fallback.

### Versión 4.0.0 - 2026-06-20

#### Detalle de solicitud: margen derivado dinámicamente
- En el desglose "Ahorro total (devolución al cliente)" del detalle de solicitud, el porcentaje de margen del **Paso 3** ya no se asume fijo en 10%. Ahora se calcula a partir de la devolución real ofrecida (`totalSaving` del snapshot) versus la devolución bruta: `margen = (1 − totalSaving / devoluciónBruta) × 100`.
- El valor mostrado se redondea al entero más cercano para mejor lectura.
- Se prioriza siempre el `totalSaving` real del snapshot, evitando recalcular con un margen hardcoded del 10%.

#### Calculadora: limpieza de glosas en "Margen de seguridad"
- Se eliminó la etiqueta "(Te Devuelvo)" junto al valor coincidente en el combo de margen de seguridad.
- Se eliminó la glosa "Valor personalizado (el oficial es X%)" debajo del selector.

### Versión 3.9.9 - 2026-06-19

#### Operación y Dashboard: ajustes en consumo de `listV2`
- Se eliminaron los parámetros `from` y `to` (fechas desde/hasta) en las llamadas a `listV2` desde el hook `useAllRefunds` de Operación, para realizar pruebas de obtención de datos sin filtro temporal en el backend.
- Se mantiene el `limit` (PAGE_SIZE) en **100** tanto en Operación (`useAllRefunds`) como en Dashboard (`dashboardService`).
- El filtrado por fecha continúa aplicándose en el cliente según la lógica de cada vista.

#### Calculadora
- El combo "Margen de seguridad" ahora inicia en **0%** y se utiliza este valor de forma consistente para todos los cálculos.
- Validación y corrección del cálculo de la "Devolución estimada" para que coincida exactamente con la diferencia entre seguro restante y seguro restante preferencial (sin aplicar margen de forma duplicada).

### Versión 3.9.8 - 2026-06-18

#### Calculadora: restricciones para admin@callcenter.cl y mejoras de simulación
- **Ocultamiento de información sensible para `admin@callcenter.cl`** en la calculadora:
  - Se ocultan las tasas preferenciales (tan preferencial como la del banco).
  - Se oculta la fórmula de cálculo del seguro.
  - Se oculta la sección "Margen aplicado".
  - El usuario `admin@tedevuelvo.cl` mantiene visibilidad completa.
- **Margen de seguridad aplicado en el detalle del cálculo**: al seleccionar un margen personalizado, ahora se refleja también en el detalle, no solo en el resumen.
- **Exportaciones (PDF, WhatsApp, Email)**: ahora reflejan la copia exacta de la simulación realizada (con o sin margen, según corresponda). Para `admin@callcenter.cl`, los tres canales ocultan tasas y fórmulas, igual que en la calculadora.
- **Corrección de monto en "Devolución Estimada"**: el encabezado del PDF y los mensajes de WhatsApp/Email ahora suman correctamente `desgravamen + cesantía` aplicando el margen seleccionado, coincidiendo con el detalle.
- **Renombre de etiqueta**: "Ahorro Estimado" → **"Devolución Estimada"** en el PDF, WhatsApp y asunto de email, para ambos perfiles.
- **Detección robusta de usuario**: la validación del email ahora normaliza (`trim().toLowerCase()`) para evitar fallas por mayúsculas/minúsculas o espacios.
- **Detalle del cálculo**: se removió la fila "Devolución cesantía" del detalle para ambos usuarios, dejando una vista más limpia.

### Versión 3.9.7 - 2026-06-11

#### Procesos Masivos - Certificados: formato unificado con backoffice
- Tanto el flujo individual (diálogo del backoffice) como el flujo masivo de generación de certificados ahora invocan **exactamente los mismos generadores de PDF**:
  - Desgravamen: `generateBancoChilePol347PDF`, `generateChevroletSfPol347PDF`, `generateGenericPol347PDF` (`pdfGenerators/bancoChilePdfGenerator.ts`).
  - Cesantía: `buildCesantiaPdf` (`pdfGenerators/cesantiaPdfGenerator.ts`, Southbridge Pol 0020123902).
- Para los mismos datos de entrada, el PDF generado en lote es **byte-equivalente** al del backoffice individual.
- En el batch de Cesantía, los campos que no vienen en el CSV (estado civil, región, ejecutivo, oficina) quedan vacíos; el resto del formato visual es idéntico.

### Versión 3.9.6 - 2026-06-10

#### Feature: Procesos Masivos - Generación masiva de cartas de corte
- **Nueva sección "Procesos Masivos"** en el sidebar (solo ADMIN), ruta `/procesos-masivos`.
- **Primera operación: Generación masiva de cartas de corte** a partir de un archivo CSV.
  - **Header esperado**: `publicId,nroCredito,nroPoliza,companyName`.
  - **Límite**: 100 solicitudes por archivo.
  - **CSV de ejemplo descargable** desde la pantalla.
- **Validaciones por fila** (las que fallan se omiten y se informan en el resumen):
  1. Existencia de `publicId` en backend.
  2. Mandato firmado (`experianStatus.hasSignedPdf === true`).
  3. **No debe existir** previamente un documento con el `kind` correspondiente (`carta-de-corte`, `carta-de-corte-cesantia` o `carta-de-corte-desgravamen`). Si existe, se omite y se solicita al usuario eliminar la carta actual antes de reprocesar.
  4. Campos `nroCredito`, `nroPoliza` y `companyName` presentes en el CSV.
- **Procesamiento por fila válida**:
  1. Persiste `nroCredito`, `nroPoliza` y `companyName` en el `calculationSnapshot`.
  2. Determina el `kind` según `tipoSeguro` y el formato (extendido para Santander/Tanner/Financorp, genérico para el resto) reutilizando exactamente la lógica del diálogo individual.
  3. Genera el PDF y lo sube a la carpeta del cliente.
- **UI por fases**: Carga → Revisión → Procesamiento (barra de progreso + log en vivo) → Resultado.
- **Pantalla de resultado**: 4 KPI cards (Generadas, Omitidas, Con error, Duración), pestañas filtro por estado, tabla detallada con motivo y enlace directo a cada solicitud, y descargas:
  - **ZIP** con todos los PDFs + `resumen.csv`.
  - **Solo `resumen.csv`**.
- **Archivos nuevos**: `src/pages/ProcesosMasivos/index.tsx`, `src/pages/ProcesosMasivos/services/corteBatchService.ts`.
- **Archivos editados**: `src/App.tsx`, `src/components/app/AppSidebar.tsx`.

#### Feature: Certificado de cobertura - fechas calculadas desde "Ingresada"
- **Fecha de inicio**: fecha en que la solicitud transitó al estado `submitted` (Ingresada) según `statusHistory`.
- **Fecha de fin**: fecha de inicio + `confirmedRemainingInstallments` (o `remainingInstallments` como fallback) meses.
- Si la solicitud nunca pasó por `submitted`, ambos campos quedan en blanco.
- **Archivos**: `src/pages/Refunds/components/GenerateCertificateDialog.tsx`.

#### Feature: Certificado de cobertura - precarga de beneficiario
- En certificados que requieren beneficiario, los campos **nombre** y **RUT** se precargan con el nombre y RUT del asegurado.
- **Archivos**: `src/pages/Refunds/components/GenerateCertificateDialog.tsx`.

#### Feature: Edición de datos bancarios - Tipo de cuenta como combo
- El campo "Tipo de cuenta" en la edición de datos bancarios pasa de input libre a combo con valores predefinidos.
- **Archivos**: `src/pages/Refunds/components/EditBankInfoDialog.tsx`.

#### Ajuste: Calculadora - margen "Te devuelvo" al 20%
- El margen de seguridad asociado a la opción "Te devuelvo" se actualiza de 10% a **20%**.
- **Archivos**: `src/pages/Calculadora/index.tsx`.

### Versión 3.9.5 - 2026-06-09

#### Fix: Calculadora - comparativa también reactiva al margen de seguridad
- **Bug**: al cambiar el `Margen de seguridad` en el select, solo se actualizaba el monto destacado de "Devolución estimada". Las líneas de "Devolución" dentro de la tarjeta de Comparativa (desgravamen y cesantía) seguían mostrando el monto de la primera estimación.
- **Fix**: los montos de devolución por seguro en la comparativa ahora usan `calcularConMargenPersonalizado` y se recalculan en vivo al cambiar el select (mismo criterio ya aplicado al PDF y al texto de compartir).
- **Archivos**: `src/pages/Calculadora/index.tsx`.

### Versión 3.9.4 - 2026-06-09

#### Fix: Calculadora - PDF y compartir reflejan la última estimación
- **Bug**: al recalcular o cambiar el margen de seguridad, el PDF y el texto de WhatsApp/Email seguían mostrando el monto de la primera estimación (con margen 10% hardcodeado).
- **Fix**: `exportarPDF`, `generarTextoCompartir` y `compartirEmail` ahora recalculan los montos (total, desgravamen y cesantía) usando `calcularConMargenPersonalizado` con el `margenSeguridad` actual. El PDF muestra el margen seleccionado en lugar del literal "10%".
- **Archivos**: `src/pages/Calculadora/index.tsx`.

### Versión 3.9.3 - 2026-06-08

#### Ajuste: Calculadora - monto del crédito sin límite superior
- **Monto del crédito**: se elimina el tope máximo de $100.000.000. Ahora acepta cualquier monto numérico ≥ $500.000.
- **Archivos**: `src/pages/Calculadora/index.tsx`.

### Versión 3.9.2 - 2026-06-08

#### Ajuste: Calculadora - límites de cuotas
- **Cuotas totales**: se eliminan los límites min/max. Ahora acepta cualquier valor numérico.
- **Cuotas pendientes**: máximo permitido **80** (mínimo 1). Se elimina el tope dinámico atado a cuotas totales.
- **Archivos**: `src/pages/Calculadora/index.tsx`.

### Versión 3.9.1 - 2026-05-27

#### Feature: Validación de documentos de crédito de consumo con IA
- **Nuevo flujo**: al hacer clic en **"Validar documentos con IA"** (cambio a "Documentos recibidos"), además de la cédula se validan automáticamente los archivos cargados en la carpeta `otros` del cliente.
- **Endpoint**: `POST` a webhook n8n configurado en `VITE_N8N_CREDITO_VALIDATION_URL`. Envía el archivo como `multipart/form-data` bajo los campos `documento`, `archivo` y `file`.
- **Detección del servicio**: devuelve `tipo_documento_detectado`, `subtipo_documento`, `corresponde_credito_consumo`, `campos_detectados` (análisis OCR de campos clave), `campos_minimos_credito` (cantidad presentes y si cumple mínimo), `validaciones_clave`, `alertas`, `motivos_no_validez` y `recomendacion`.
- **Criterio de recomendación**: la UI usa exclusivamente `cumple_minimo` + `recomendacion` del campo `extra` para decidir si se muestra **"Recomendado avanzar"** o **"Revisión sugerida"**. Se eliminó la dualidad con `es_valida_para_continuar_proceso` para evitar mensajes contradictorios.
- **Visualización por documento**: se muestra badge de estado, lista de campos detectados (ej. "monto_credito", "tasa_interes", "numero_credito"), si corresponde a crédito de consumo, y observación de campos mínimos.
- **Resumen grupal**: al finalizar se presenta un resumen consolidado con conteo de documentos recomendados vs. con revisión sugerida, y permite forzar el avance si hay advertencias.
- **Archivos nuevos**: `src/lib/creditoValidation.ts`.
- **Archivos editados**: `src/pages/Refunds/components/CedulaValidationDialog.tsx`, `src/pages/Refunds/Detail.tsx`.

#### Feature: Toggle en Ajustes para activar/desactivar validación de crédito
- **Nuevo flag independiente**: en `Ajustes > Validación con IA` se agregó un segundo toggle **"Validación de documentos de crédito con IA"** (hook `useCreditoDocsValidationSettings`). Permite operar con solo cédula, solo crédito, ambos o ninguno.
- **Archivos**: `src/pages/Ajustes/components/AIValidationSection.tsx`, `src/hooks/useAIValidationSettings.ts`.

#### UX: Animación de pasos durante validación
- **Estados de carga visibles**: durante la validación de cédula se muestran 4 pasos animados secuencialmente ("Preparando imágenes", "Analizando anverso", "Analizando reverso", "Verificando correspondencia") para evitar la sensación de proceso "pegado".
- **Duración**: cambio de paso cada ~1.4 segundos con íconos distintos por etapa.

#### Fix: Error "Cannot read properties of undefined (reading 'campos')"
- **Causa**: resultados de validación de crédito previos (desde HMR o estado persistente) carecían del campo `extra`.
- **Fix**: se agregó fallback `extra = result.extra ?? { recomendado: false }` antes de acceder a `extra.campos` o `extra.corresponde`.

### Versión 3.8.0 - 2026-05-20

#### Feature: Validación visual de cédula con IA antes de "Documentos recibidos"
- **Cambio**: en el cambio de estado a **"Documentos recibidos"**, el botón "Actualizar estado" queda deshabilitado y se reemplaza por **"Validar documentos con IA"**.
- **Flujo**:
  1. Operador genera Carta de Corte (carga `nroPoliza` + `nroCredito`).
  2. Operador hace clic en "Validar documentos con IA" → modal descarga `cedula-frente` y `cedula-trasera` desde el backend y los envía como `multipart/form-data` (`anverso`, `reverso`, `requiere_ambas_caras=true`) al webhook n8n configurado en `VITE_N8N_CEDULA_VALIDATION_URL` (default: `https://gary-tester.app.n8n.cloud/webhook/validar-cedula-chilena`).
  3. Estado de carga: "Estamos validando los documentos…".
  4. Según `resultado_final` se muestra título + mensaje + acción recomendada (via `buildDocumentValidationMessage()`).
  5. Si `es_valida_para_continuar_proceso === true`, se habilita "Continuar y actualizar estado" y el botón "Actualizar estado" en el diálogo principal.
  6. Si es `false`, se bloquea el avance y se ofrece "Reintentar" o "Volver a cargar documentos".
  7. En timeout/red/500 se muestra mensaje genérico y se permite reintentar; no se avanza automáticamente.
- **Seguridad / privacidad**:
  - No se exponen scorings técnicos (`scoring_anverso`, `scoring_reverso`, `scoring_consistencia`, MRZ, QR, etc.) ni datos personales.
  - No se loguea la respuesta completa del servicio.
  - No se envía `Content-Type` manual; el browser arma el boundary multipart.
- **Validaciones frontend**: existencia de ambos archivos, tipos permitidos (`image/jpeg`, `image/png`, `image/webp`), tamaño máximo 10 MB por imagen.
- **Archivos nuevos**: `src/lib/cedulaValidation.ts`, `src/pages/Refunds/components/CedulaValidationDialog.tsx`.
- **Archivos editados**: `src/pages/Refunds/Detail.tsx`.

### Versión 3.7.7 - 2026-05-20

#### Fix: Datos bancarios quedaban en blanco al editar (Pagos programados)
- **Problema**: en el detalle de una solicitud (`/refunds/:id`), al editar los datos de la cuenta bancaria desde el bloque "Pagos programados" y confirmar, los campos `Banco` y `Tipo de cuenta` quedaban vacíos si sólo se modificaba un campo (por ejemplo, el número de cuenta).
- **Causa**: `EditBankInfoDialog` enviaba sólo los campos modificados (`{ bankInfo: { accountNumber: 'x' } }`), pero el backend reemplaza el subdocumento `bankInfo` completo en cada PATCH, por lo que los campos no enviados quedaban en `undefined`.
- **Fix**: el diálogo ahora siempre envía el objeto `bankInfo` completo (`bank`, `accountType`, `accountNumber`), haciendo merge de los valores actuales con los editados antes del PATCH. La validación de "no hay cambios" se mantiene comparando contra los `defaults` originales.
- **Archivos**: `src/pages/Refunds/components/EditBankInfoDialog.tsx`.

### Versión 3.7.6 - 2026-05-13

#### Fix: Derivación independiente de primas cuando faltan tasas
- **Problema**: tras 3.7.5, los detalles seguían mostrando la prima stale ($3.198) en casos donde `tasaBanco` no estaba disponible (N/A). El helper `derivePremiumsFromSnapshot()` requería ambas tasas (`tasaBanco` y `tasaTDV`) para derivar cualquier prima, así que ante la ausencia de `tasaBanco` caía al snapshot completo y devolvía también la nueva prima vieja.
- **Fix**:
  - `currentMonthlyPremium` y `newMonthlyPremium` ahora se derivan **de forma independiente**: si solo falta `tasaBanco`, se sigue recalculando la nueva prima con `saldoConfirmado × tasaTDV`; si solo falta `tasaTDV`, se mantiene la actual recalculada.
  - `monthlySaving` se deriva cuando ambas primas pudieron calcularse; en otro caso, fallback al snapshot.
  - Se añadió `saldoInsoluto` al `formDataSnapshot` y al PDF de la Calculadora para que la simulación quede trazable end-to-end.
- **Resultado verificado**: caso del usuario (saldo $13.326.226, tasaBanco N/A, tasaTDV vigente) ahora muestra correctamente **$4.531** como nueva prima en `/refunds/:id`, exports y certificados, sin que el operador deba intervenir.
- **Archivos**: `src/lib/snapshotPremiums.ts`, `src/pages/Refunds/Detail.tsx`, `src/pages/Calculadora/index.tsx`.

### Versión 3.7.5 - 2026-05-13

#### Fix: Desincronización entre snapshot guardado y datos confirmados (primas mensuales)
- **Problema**: en `/refunds/:id` (y en exports/certificados) la "Prima mensual actual" y la "Nueva prima mensual" podían mostrar valores antiguos (ej. $3.198 cuando lo correcto era $4.531) cuando el snapshot fue calculado antes de confirmarse el saldo insoluto, monto total o cuotas del crédito. El bloque "Montos calculados (Preferencial)" se recalculaba en vivo, pero los campos del snapshot mostraban el valor stale, generando inconsistencia visible para el usuario.
- **Causa**: la UI leía directamente `calculationSnapshot.currentMonthlyPremium` y `calculationSnapshot.newMonthlyPremium`, valores persistidos en una simulación anterior con datos previos a la confirmación.
- **Fix (defensa en dos capas)**:
  - **Capa 1 — UI defensiva**: nuevo helper `derivePremiumsFromSnapshot()` en `src/lib/snapshotPremiums.ts` que recalcula en runtime las primas mensuales usando los **datos confirmados actuales** (`saldoConfirmado × tasaTDV` para preferencial y `montoConfirmado × tasaBanco / cuotasConfirmadas` para banco). Si faltan datos para derivar (sin tasa, edad o saldo), hace fallback al valor del snapshot.
  - **Capa 2 — Auto-recálculo al guardar (ya existente)**: `EditSnapshotDialog` ya dispara recálculo automático cuando se editan campos confirmados; sigue vigente.
- **Lugares actualizados**:
  - `src/pages/Refunds/Detail.tsx` — bloques "Prima mensual actual", "Nueva prima mensual", "Ahorro mensual" y "Ahorro total".
  - `src/pages/Refunds/List.tsx` — columna y card "Valor Nueva Prima".
  - `src/pages/Refunds/components/ExportToExcelDialog.tsx` — campos exportados.
  - `src/pages/Refunds/components/GenerateExcelDialog.tsx` — `primaSeguro`.
  - `src/pages/Refunds/components/GenerateCertificateDialog.tsx` — `getPrimaUnicaFromSnapshot`.
  - `src/pages/Solicitudes/List.tsx` — exportación CSV.
- **Resultado**: el usuario ve siempre los valores correctos sin necesidad de pulsar "Recalcular ahora" en el editor de snapshot.
- **Archivos**: `src/lib/snapshotPremiums.ts` (nuevo), `Detail.tsx`, `List.tsx` (Refunds y Solicitudes), `ExportToExcelDialog.tsx`, `GenerateExcelDialog.tsx`, `GenerateCertificateDialog.tsx`.

### Versión 3.7.4 - 2026-05-13

#### Fix: Ordenamiento de columnas en listado de Solicitudes
- **Problema**: los botones de ordenamiento (asc/desc) en las columnas del listado de Solicitudes (`/refunds`) no respondían al hacer clic.
- **Causa**: `handleSort` enviaba al backend un valor de `sort` con formato `campo:direccion` (ej. `createdAt:desc`) que el endpoint no reconoce (espera `recent`/`old`), y además no aplicaba ningún ordenamiento client-side, por lo que el clic no producía cambios visibles.
- **Fix**:
  - Ordenamiento client-side aplicado sobre los items visibles para todas las columnas: ID, Nombre, RUT, Email, Estado, Monto estimado, Institución y Creación.
  - Para la columna **Creación** se envía además `sort=recent|old` al backend (`listV2` y `search`) para reordenar el dataset completo, no solo la página actual.
- **Archivo**: `src/pages/Refunds/List.tsx`.

### Versión 3.7.1 - 2026-05-06

#### Fix: Moneda en Certificado Póliza 347
- **Corrección visual**: en la primera página del certificado de cobertura de desgravamen (variantes Genérico y Banco de Chile), la sección **MONEDA** marcaba por defecto **UF**. Ahora marca correctamente **Peso**, alineado con la operación real de los créditos.
- **Archivo**: `src/pages/Refunds/components/pdfGenerators/bancoChilePdfGenerator.ts`.

### Versión 3.7.0 - 2026-05-05

#### Certificados Póliza 347 (Desgravamen)
- **Reemplazo de Pólizas 342/344**: se sustituyó la generación de certificados antiguos por la nueva **Póliza 347**, en sus dos variantes: genérica (`Pol347_GENERICO`) y Banco de Chile (`Pol347_BCO_CHILE`).
- **Copia literal de los PDFs de referencia**: 10 páginas redibujadas con jsPDF, respetando textos legales, tablas de Plan 1/2/3, casillas, márgenes y bloques de firmas.
- **Nueva matriz de Planes**:
  - Plan 1 → ≤ $20.000.000
  - Plan 2 → $20.000.001 – $60.000.000
  - Plan 3 → $60.000.001 – $100.000.000
- **Tasas TBM** por plan y tramo de edad aplicadas al cálculo de Prima Única.
- **Diferenciación literal**: ajustes de etiquetas (`Tasa Bruta Mensual` vs `Tasa Comercial Bruta Mensual`) y bloque de beneficiario (Banco de Chile como beneficiario irrevocable vs texto genérico del acreedor).
- **Layout de firmas corregido**: las firmas TDV / AuguStar van inline (dos columnas) tras la "Autorización para el Tratamiento de Datos Personales", sin página adicional, replicando el documento original.
- **Nombre de archivo**: `Cert_Cobertura_Desgravamen_Pol347_<RUT>_<Folio>.pdf`.
- **Backups**: se mantienen `bancoChilePdfGenerator.backup.ts` y `GenerateCertificateDialog.backup.tsx` para rollback rápido.

### Versión 3.6.0 - 2026-04-29

#### Operación: Desglose por institución en "Solicitudes ingresadas"
- **Nuevo Sheet de desglose** (`InstitutionBreakdownSheet`): al hacer clic en la caluga "Solicitudes ingresadas" del Resumen de Operación, se abre un panel lateral que agrupa las solicitudes por institución financiera, mostrando cantidad, días promedio en la etapa y solicitudes con tiempo excedido respecto al objetivo de la etapa.
- **Ordenamiento configurable**: el usuario puede ordenar el desglose por "Más excedidas" (default), "Cantidad" o "Días promedio" mediante un `ToggleGroup`.
- **Resaltado de SLA**: los promedios que superan el `stageObjectiveDays` se resaltan en rojo y se muestra un badge con la cantidad de solicitudes excedidas por institución.
- **Navegación contextual**: al seleccionar una fila, se navega a `/refunds` con `status`, `from`, `to`, `institution` y `autoSearch=true` precargados, manteniendo coherencia con el resto del flujo.

#### Resumen Financiero: nueva caluga "Monto total a pagar a clientes"
- **Nuevo KPI**: en el Resumen de Operación se agregó la caluga **"Monto total a pagar a clientes"**, que suma el `realAmount` de todas las solicitudes en estado **"Pago Programado"** dentro del rango de fechas seleccionado.
- **Click-through al listado**: al hacer clic se navega al listado de solicitudes filtrado por `status=payment_scheduled`, con el rango de fechas y `autoSearch=true`.

#### Fix: alineación de conteos entre caluga y listado (currentStatusOnly)
- **Discrepancia resuelta**: la caluga mostraba 41 solicitudes y el detalle abría 264 porque el listado usaba modo histórico amplio (`wasInStatusDuringRange`), incluyendo solicitudes que ya habían transicionado a otros estados.
- **Nuevo parámetro `currentStatusOnly`**: cuando se navega desde una caluga del Resumen, la URL incluye `currentStatusOnly=true`. El listado restringe los resultados a solicitudes cuyo **estado actual** coincide con el filtro y que transicionaron a ese estado dentro del rango, dejando ambas vistas con el mismo número.
- **Archivos**: `src/pages/Refunds/List.tsx` y `src/pages/Operacion/tabs/Resumen.tsx` (helper `buildRefundsUrl`).

### Versión 3.5.0 - 2026-04-25

#### Nuevo módulo: Conciliación bancaria
- **Nueva ruta `/conciliacion`** (acceso ADMIN) con entrada en el sidebar.
- **Listado de movimientos bancarios** de la cuenta corriente (mock con seed inicial + botón "Sincronizar banco" para simular nuevos depósitos). Pendiente de conectar al servicio real de scraping.
- **KPIs**: total depósitos, monto conciliado, monto por conciliar y solicitudes pendientes de pago.
- **Filtros por estado** del movimiento: pendiente, parcial, conciliado, ignorado y todos. Búsqueda por descripción / referencia / contraparte.
- **Matching 100% manual** mediante diálogo dedicado:
  - Lista solo solicitudes en estado **`payment_scheduled`** obtenidas vía `refundAdminApi.search`.
  - Permite **dividir un depósito entre N solicitudes** (split) hasta llegar a saldo cero.
  - Auto-sugerencia del monto a aplicar en función del `realAmount` registrado en `statusHistory`.
  - Validación de saldo (no permite exceder el monto remanente del movimiento).
- **Estado de la solicitud intacto**: la conciliación solo registra la asociación; no transiciona la solicitud a `paid`.
- **Acciones por movimiento**: ignorar/reactivar y eliminar asociaciones individuales (libera saldo).
- **Persistencia local** (localStorage) para movimientos y enlaces mientras se construye el backend.

#### Fix crítico: cálculo de prima del banco (Desgravamen)
- **Base correcta**: La prima única y la prima mensual del banco ahora se calculan sobre el **monto total del crédito original** (`montoCredito × tasa`), no sobre el saldo insoluto. El saldo insoluto se sigue usando únicamente para la tasa preferencial y el cálculo del seguro restante / devolución.
- **División por cuotas originales**: La prima mensual se divide por las **cuotas totales del crédito**, no por `cuotasUtilizadas` (que es solo el índice usado para buscar la tasa más cercana en la tabla del banco). Esto corrige el caso donde modificar las cuotas pendientes alteraba erróneamente la prima mensual mostrada.
- **Aplicado en**: `src/lib/calculadoraUtils.ts` (bloques `desgravamen` y `ambos`), propagado tanto a la calculadora pública como al editor de snapshot de solicitudes.

#### UI: claridad en el detalle del cálculo
- **Calculadora pública (`/calculadora`)**:
  - Renombrada la etiqueta **"Cuotas utilizadas"** a **"Cuotas usadas para tasa"** para dejar claro que es solo el índice de la tabla del banco.
  - Bloque **"Montos calculados (Banco)"** ahora muestra primero **"Monto total crédito"** (la base real del cálculo) y debajo, en formato pequeño/itálico, el "Saldo insoluto (referencia)".
  - Bloque **"Fórmula"** y exportación a PDF actualizados: `Prima única = Monto total crédito × Tasa`, `Prima mensual = Prima única / Cuotas originales`, `Seguro restante = Prima mensual × Cuotas pendientes`.
- **Detalle de solicitud (`Refunds/Detail.tsx`)**: Tooltip "Fórmula prima banco" actualizado con la base correcta y nota italizada aclarando el rol de "Cuotas usadas para tasa".

#### Editor de snapshot: botón "Recalcular ahora"
- **Forzar auto-recálculo**: Se agregó el botón **"Recalcular ahora"** en `EditSnapshotDialog` para gatillar manualmente el recálculo de primas y ahorros con la lógica vigente, sin necesidad de modificar campos del formulario. Útil para revalidar solicitudes existentes tras un fix en la fórmula.

### Versión 3.4.0 - 2026-04-24

#### Reemplazo de Certificado de Cobertura de Cesantía en carpeta del cliente
- **Detección de duplicados**: al subir el Certificado de Cobertura de Cesantía (`kind: certificado-de-cobertura`) a la carpeta del cliente, el sistema ahora verifica si ya existen documentos del mismo `kind` mediante `refundAdminApi.listDocs`.
- **Confirmación al usuario**: si se detectan certificados previos, se abre un `AlertDialog` informando al usuario cuántos archivos serán reemplazados y solicitando su confirmación explícita antes de continuar.
- **Reemplazo seguro**: tras confirmar, los certificados existentes se eliminan en paralelo (`DELETE /refund-requests/admin/:docId`) y luego se sube el nuevo PDF, evitando archivos huérfanos o duplicados.
- **Feedback diferenciado**: el toast de éxito indica explícitamente cuántos certificados previos fueron reemplazados.
- **Alcance acotado**: el cambio aplica únicamente al flujo de **Cesantía** (`GenerateCesantiaCertificateDialog`). El flujo de **Desgravamen** (`GenerateCertificateDialog`) y el resto de generadores no fueron modificados.

### Versión 3.3.9 - 2026-04-23

#### Exportación a Excel: columna "Número del certificado (Folio)"
- **Nueva columna**: Se agregó la columna **"Número del certificado (Folio)"** en la exportación a Excel del listado de solicitudes (`Exportar a Excel`), ubicada entre **Nº Póliza** y **Nº Crédito**.
- **Origen del dato**: Se popula con el `nroFolio` asignado a la solicitud (desde `calculation.nroFolio` o el campo de nivel superior). Si la solicitud aún no tiene folio asignado, la celda muestra `N/A`.

### Versión 3.3.8 - 2026-04-16

#### Formato consistente de montos con punto como separador de miles
- **Detalle de solicitud**: El bloque "Resumen del cálculo" ahora usa `formatCLPNumber` para mostrar todos los montos con `.` como separador de miles (ej: `$211.968`), evitando la coma de la configuración regional.
- **Listado de solicitudes**: La columna "Valor Nueva Prima" (desktop y mobile) reemplaza `toLocaleString('es-CL')` por `formatCLPNumber` y aplica redondeo a 3 decimales para eliminar ruido de punto flotante (ej: `211.96800000000002` → `211.968`).
- **Exportación a Excel**: Todos los montos numéricos (Monto Total Crédito, Primas, Saldo Insoluto, Costo Nuevo Seguro TDV, desglose Desgravamen/Cesantía, Ahorros, Monto Estimado) se exportan como strings ya formateados con `.` como separador de miles, redondeando internamente a 3 decimales para evitar que Excel reinterprete los valores con la configuración regional del usuario.

### Versión 3.3.7 - 2026-04-15

#### Carta de Corte especial para Santander Consumer
- **Formato extendido**: La Carta de Corte especial (4 páginas con documentos notariales) ahora también se genera para solicitudes de **Santander Consumer**, además de Banco Santander.

### Versión 3.3.6 - 2026-04-15

#### Fix: Nómina — monto real de devolución en diálogo de solicitudes
- **Monto real priorizado**: El diálogo "Agregar desde solicitudes" ahora muestra el monto real de devolución (`realAmount`) en lugar del monto simulado (`estimatedAmountCLP`). Se prioriza el campo de nivel superior y luego el `statusHistory`; si no existe monto real confirmado, se muestra `$0`.

### Versión 3.3.5 - 2026-04-14

#### Fix: Carta de Corte — guardado condicional de datos de crédito
- **Guardado inteligente**: El modal de generación de Carta de Corte (genérico y Santander) ahora solo ejecuta el `PATCH /update` cuando el Nº de Crédito o Nº de Póliza realmente cambiaron respecto al snapshot existente. Si los valores ya están cargados y no fueron modificados, se salta el guardado y pasa directo a la vista previa.
- **Eliminación de error 404**: Se resolvió el error "Refund request not found" que aparecía al intentar guardar datos de crédito ya existentes, evitando llamadas innecesarias al backend.

### Versión 3.3.4 - 2026-04-11

#### Botón "Solicitar datos bancarios" activo
- **Endpoint integrado**: Se activó el botón para invocar `PATCH /refund-requests/admin/:id/resend-scheduled-payment-email`, enviando el payload con nombre del cliente, email, ID de solicitud, monto real de devolución (`realAmount`), estado y link de acción (`https://www.tedevuelvo.cl/login`).
- **Modal de confirmación mejorado**: Se reemplazó el `window.confirm` nativo del navegador por un `AlertDialog` estilizado con el diseño del sistema, mostrando el email del destinatario y botones "Cancelar" / "Enviar correo".
- **Feedback de estado**: Indicador de carga ("Enviando...") en el botón y notificaciones toast para éxito y error.

### Versión 3.3.3 - 2026-04-10

#### Nº Póliza y Nº Crédito en búsqueda, grilla y exportación
- **Filtros de búsqueda**: Se agregaron campos de filtro por "Nº Póliza" y "Nº Crédito" en la sección de filtros de solicitudes, permitiendo buscar solicitudes por estos datos del snapshot.
- **Columnas en grilla**: Se añadieron las columnas "Nº Póliza" y "Nº Crédito" en la tabla de solicitudes (desktop y mobile) después de "Institución".
- **Exportación a Excel**: Los campos "Nº Póliza" y "Nº Crédito" se incluyen en la exportación a Excel dentro de la sección "Datos del crédito".

#### Corrección de selección individual de solicitudes
- **Bug fix**: Se corrigió un error donde al seleccionar una solicitud individual se marcaban todas. El problema se debía a que el campo `id` (MongoDB `_id`) no se normalizaba correctamente en las respuestas de los endpoints `list` y `search`, causando que todos los items compartieran un identificador `undefined`.

### Versión 3.3.2 - 2026-04-10

#### Validación obligatoria de datos de crédito en Carta de Corte
- **Campos obligatorios antes de generar**: Los campos "Nº de Crédito" y "Nº de Póliza" son ahora obligatorios antes de poder generar la vista previa de cualquier Carta de Corte (genérica o Santander).
- **Indicadores visuales de estado**: Se agregaron badges con íconos que muestran el estado de completitud de los datos (ámbar con `AlertCircle` para incompleto, esmeralda con `CheckCircle` para completo).
- **Botón Vista Previa deshabilitado**: El botón permanece deshabilitado hasta que ambos campos estén correctamente completados.

#### Persistencia automática al generar vista previa
- **Guardado automático en snapshot**: Al hacer clic en "Vista Previa", los valores de `nroPoliza` y `nroCredito` se guardan automáticamente en el `calculationSnapshot` mediante llamada a `refundAdminApi.updateData`.
- **Indicador de progreso**: Se muestra un spinner (`Loader2`) durante el proceso de guardado antes de mostrar la vista previa.
- **Invalidación de caché**: Tras el guardado exitoso, se invalida el caché de la solicitud (`queryClient.invalidateQueries`) para que los datos actualizados se reflejen inmediatamente en todos los componentes.

#### Validación de datos de crédito en cambio de estado "Documentos recibidos"
- **Campos obligatorios y de solo lectura**: Al cambiar el estado a "Documentos recibidos", los campos "Nº de Póliza" y "Nº de Crédito" son obligatorios pero aparecen como solo lectura (no editables).
- **Validación de precarga**: El sistema valida que estos datos ya existan en el snapshot. Si faltan, muestra un error instructivo indicando que deben cargarse previamente desde la generación de Carta de Corte.
- **Indicadores visuales diferenciados**: 
  - Verde con `CheckCircle` cuando los datos están presentes.
  - Rojo con `AlertCircle` cuando faltan, con instrucciones claras para el usuario.
- **Eliminación de guardado redundante**: Se removió la llamada API duplicada durante el cambio de estado, ya que los datos se guardan automáticamente en el paso de Carta de Corte.

### Versión 3.3.1 - 2026-04-10

#### Campos Nro. Póliza y Nro. Crédito en Snapshot
- **Nuevos campos en editor de snapshot**: se agregaron `nroPoliza` y `nroCredito` en la sección "Datos confirmados del crédito" del diálogo de edición de snapshot, permitiendo registrar estos datos junto al cálculo de la solicitud.
- **Persistencia en snapshot**: ambos campos se envían como parte del `calculationSnapshot` al backend.

#### Precarga de Nro. Póliza y Nro. Crédito en Carta de Corte
- **Formulario genérico y Santander**: al abrir el diálogo de generación de carta de corte, los campos "Nº de Crédito" y "Nº de Póliza" se precargan automáticamente desde `calculationSnapshot.nroCredito` y `calculationSnapshot.nroPoliza` si existen.

#### Precarga de Nro. Póliza y Nro. Crédito en Archivo Altas CIA
- **Autocompletado al abrir diálogo**: al abrir el modal de generación de Altas CIA, los campos "Número de Póliza" y "Código de Crédito" se precargan desde el snapshot de cada solicitud, reduciendo el ingreso manual.

#### Actualización de Tasas de Desgravamen
- **Tasas actualizadas**: Banco Ripley, Forum, Scotiabank y Tanner con nuevas tasas vigentes.
- **Nuevas instituciones**: se agregaron Chevrolet SF, Marubeni y Santander Consumer al mapeo de instituciones de la calculadora, desglose de seguros y homologación de nombres.

#### Botón "Solicitar datos bancarios" (próximamente)
- **Nuevo botón en detalle de solicitud**: visible solo cuando la solicitud está en estado "Pago programado", permite (en futuro) reenviar un correo al cliente para que ingrese sus datos de transferencia bancaria.
- **Estado deshabilitado**: el botón se muestra deshabilitado con tooltip informativo indicando que la funcionalidad está en desarrollo.

### Versión 3.3.0 - 2026-04-05

#### Folio automático en Certificados de Cobertura
- **Asignación automática de folio**: al abrir el diálogo de generación de certificados, el sistema asigna automáticamente un número de folio único vía API (`PATCH /assign-folio`).
- **Reasignación de folio**: se agregó un botón para solicitar un nuevo correlativo (`?reassign=true`), invalidando el folio anterior.
- **Bloqueo de vista previa**: la previsualización del documento queda bloqueada hasta que el folio se asigne exitosamente, garantizando trazabilidad.

#### Alertas de tiempo excedido en Operación (Resumen)
- **Badges visuales en pipeline**: se agregaron indicadores rojos con ícono de alerta en las calugas del pipeline de Resumen, mostrando cuántas solicitudes han superado los días objetivo configurados en Ajustes → Objetivos por Etapa.
- **Tooltips informativos**: al pasar el cursor sobre el badge se muestra el detalle de la cantidad y los días objetivo.
- **Consistencia con filtros**: los contadores de overdue se calculan sobre el mismo universo de datos filtrados por fecha que las calugas del pipeline.

#### Nómina - Nº Documento por defecto
- **Valor por defecto**: al agregar solicitudes desde "Agregar desde solicitudes", el campo "Nº Documento" ahora se autocompleta con el valor "1".

#### Fix: Carta de Corte Banco Santander — PDF subido con formato incorrecto
- **Problema**: al subir la carta de corte a la carpeta del cliente, el PDF se generaba con el formato genérico antiguo en lugar del formato Santander V3 previsualizado.
- **Solución**: se creó `generateSantanderCortePdfBlob` que genera el PDF con el formato V3 completo (texto legal "viene a comunicar", 4 páginas con imágenes institucionales adjuntas), y se actualizó el handler de subida para usarlo.

#### Nómina - Descarga dual TXT + Excel
- **Exportación automática a Excel**: al presionar "TXT Normal", ahora se descargan simultáneamente el archivo TXT (sin cambios en su lógica) y un archivo XLSX con las mismas filas de la nómina, incluyendo RUT, nombre, banco, cuenta, monto y demás campos.

#### Nómina - Etiqueta "En desarrollo" removida
- **Módulo listo para producción**: se removió la etiqueta "En desarrollo" del ítem "Nómina" en el menú lateral, marcándolo como `live`.

#### Fix: Diálogo Archivo Altas CIA — Acordeones no expandibles
- **Problema**: las solicitudes dentro del modal de generación de Altas CIA no podían desplegarse para completar datos faltantes, debido a que el componente `ScrollArea` de Radix interceptaba los eventos de clic del `AccordionTrigger`.
- **Solución**: se reemplazó el `Accordion` de Radix por una lista expandible personalizada con estado controlado, y se sustituyó `ScrollArea` por un `div` con `overflow-y-auto`.
- **Paginación interna**: se agregó paginación de 20 ítems por página dentro del diálogo para evitar bloqueos del DOM al procesar cientos de registros.

### Versión 3.2.9 - 2026-03-19

#### Corrección de lógica de cálculo de primas (calculadora y editor de snapshot)
- **Prima Única Banco**: corregida para calcularse sobre el monto total del crédito (`montoCredito × tasaActual`) en lugar del saldo insoluto.
- **Prima Mensual Banco**: ahora se divide la prima única por las cuotas utilizadas de la tabla de tasas (`primaUnica / cuotasUtilizadas`).
- **Saldo Insoluto estimado**: cuando no se provee, se estima proporcionalmente como `montoCredito × (cuotasPendientes / cuotasTotales)`.
- **Fórmulas en detalle de solicitud**: la sección de desglose de cálculos ahora usa `confirmedRemainingInstallments` (cuotas confirmadas) en lugar de las cuotas de simulación.

#### Actualización de Tasas Comerciales Brutas Mensuales (TC/TBM por mil)
- **Póliza 342 (Estándar, ≤20M)**: tasa 18-55 años actualizada de 0.2970 → **0.3000**; tasa 56-65 años de 0.3733 → **0.3900**.
- **Póliza 344 (Prime, >20M)**: tasa 18-55 años actualizada de 0.3267 → **0.3440**; tasa 56-65 años de 0.4106 → **0.3430**.
- Cambio aplicado en certificados genéricos (`GenerateCertificateDialog`) y en el generador específico de Banco de Chile (`bancoChilePdfGenerator`).

#### Fix: tablas de tasas hardcodeadas en PDF (GenerateCertificateDialog)
- **Póliza 344 (Prime)**: las tablas visuales del PDF mostraban valores antiguos (0,3267 / 0,4106); corregidas a **0,3440 / 0,3430**.
- **Póliza 342 (Estándar)**: las tablas visuales del PDF mostraban valores antiguos (0,2970 / 0,3733); corregidas a **0,3000 / 0,3900**.
- Se actualizaron las 8 instancias de tablas hardcodeadas en `GenerateCertificateDialog` (4 tablas × 2 rangos de edad).

#### Fix: tablas de tasas hardcodeadas en PDF Banco de Chile (bancoChilePdfGenerator)
- **Póliza 344 (Prime)**: las tablas visuales mostraban `0,34` para ambos rangos; corregidas a **0,3440** (18-55 años) y **0,3430** (56-65 años).
- Se actualizaron las 4 instancias en 2 tablas de tasas y el ejemplo de cálculo (`$367.200` → **`$371.520`**).
- Las tasas de Póliza 342 (Estándar) ya estaban correctas (`0,30` / `0,39`).

---

### Versión 3.2.8 - 2026-03-12

#### Métricas Call Center en Dashboard
- **Nueva sección dedicada**: se añadió un bloque exclusivo de KPIs para Call Center con "Total primas estimadas" y "Ticket promedio".
- **Cálculo correcto de primas**: la prima total se calcula como `newMonthlyPremium × remainingInstallments` desde el `calculationSnapshot`, reemplazando el uso incorrecto de `estimatedAmountCLP`.
- **Reorganización de calugas principales**: se removió la caluga Call Center de la fila principal y se ajustó el grid a 5 columnas para mejor distribución visual.

---

### Versión 3.2.7 - 2026-03-12

#### Corrección de datos obsoletos al reabrir editor de snapshot
- **Protección contra datos stale**: al reabrir inmediatamente el editor de snapshot tras guardar, los valores guardados se mantienen correctamente gracias a un puente de estado local (`latestSavedValuesRef`) con ventana de 15 segundos.
- **Recálculo condicional**: la auto-calculación de primas y ahorros ahora solo se ejecuta cuando el usuario modifica explícitamente campos de crédito (`age`, `totalAmount`, `originalInstallments`, `remainingInstallments`), evitando sobrescribir valores recién guardados al montar el modal.

#### Simplificación de tipos de crédito
- **Eliminación de opciones no utilizadas**: se removieron "Hipotecario" y "Comercial" del combo de tipo de crédito en el editor de snapshot, dejando solo "Consumo" y "Automotriz".

---

### Versión 3.2.6 - 2026-03-07

#### Auto-cálculo de primas y ahorros en editor de snapshot
- **Recálculo automático** de los campos `currentMonthlyPremium`, `newMonthlyPremium`, `monthlySaving` y `totalSaving` al modificar datos del crédito (edad, monto, cuotas, tipo de seguro) en el editor de snapshot.
- Los campos de primas y ahorros son ahora **solo lectura**, calculados con la lógica de `calcularDevolucion`.
- **Confirmación visual diferenciada**: en el paso de confirmación de cambios, los campos auto-calculados se muestran en una sección separada con borde punteado e ícono de calculadora, distinguiéndolos de los campos editados manualmente.

---

### Versión 3.2.5 - 2026-03-05

#### Validación de documentos al cambiar estado
- **Validación obligatoria** al cambiar a "Documentos recibidos" o "Ingresado": el sistema verifica que existan documentos con los kinds `cedula-frente`, `cedula-trasera`, `signed-mandate` y `carta-de-corte`. Si falta alguno, se informa cuál y se bloquea el cambio.
- **Corrección de sincronización de cache**: unificada la query key de documentos (`refund-documents`) entre el detalle y la sección de documentos para que los archivos recién subidos se reflejen inmediatamente en la validación.

#### Subir Carta de Corte a carpeta del cliente
- **Nuevo botón "Subir a Carpeta del Cliente"** en la vista previa de la Carta de Corte (formatos genérico y Santander).
  - Genera un PDF con jsPDF y lo sube automáticamente al endpoint `/upload-file` con kind `carta-de-corte`.
  - Invalida el cache de documentos para disponibilidad inmediata en la sección de documentos.
  - Botón con color verde esmeralda diferenciado para mejor experiencia visual.

---

### Versión 3.2.4 - 2026-03-01

#### Nuevo módulo: Nómina de Devoluciones
- **Generación de archivos TXT para Scotiabank**: Nueva página `/nomina-devoluciones` para crear nóminas de pago desde datos manuales, CSV o solicitudes existentes.
  - Importación directa desde solicitudes en estado "Pago Programado" con datos bancarios, mapeando RUT, nombre, email, banco y cuenta.
  - Importación CSV con detección automática de separador (`,` o `;`).
  - Generación de archivo TXT en modo normal o agrupado.
  - Persistencia local de borradores con restauración automática.
  - Header configurable: Nombre empresa (TDV SERVICIOS SPA), RUT (78168126-1), Convenio (003).
  - Valores por defecto: CTACTE SCOTIABANK, VARIOS, sucursal 000, glosa "Devolución Tedevuelvo".
  - Homologación automática de nombres de banco (ej: "Banco BCI" → "BCI").
  - Vista responsive con modos Compacto/Expandido.

#### Eliminación de documentos públicos
- **Nuevo botón "Eliminar documento"** en la sección de documentos públicos del detalle de solicitud.
  - Endpoint: `DELETE /api/v1/refund-requests/admin/:id`.
  - Diálogo de confirmación antes de eliminar permanentemente.
  - Recarga automática de la lista de documentos tras eliminación exitosa.

#### Mejoras en validación de documentos
- **Checklist actualizado** al cambiar estado a "Documentos recibidos": ahora incluye verificación de que todos los documentos tengan su **tipo correspondiente** asignado (no solo la carta de rechazo).

#### Ajustes en sidebar
- **Etiqueta "En desarrollo"** agregada al ítem "Nómina" en el menú lateral.
- **Removida etiqueta "En desarrollo"** del ítem "Ajustes".

---

### Versión 3.2.3 - 2026-02-27

#### Actualización de tasas Banco de Chile — Desgravamen
- **Nuevas tasas planas** para seguro de desgravamen de Banco de Chile, sin variación por monto ni tramo de edad:
  - 12 meses: 0.652% | 24 meses: 1.304% | 36 meses: 1.480% | 48 meses: 2.608% | 60 meses: 3.260%
- Tasas anteriores (variables por monto y edad, ~0.80% a ~4.17%) reemplazadas en `tasas_formateadas_te_devuelvo.json`.

---

### Versión 3.2.2 - 2026-02-24

#### Carta de Corte Santander — Nuevo formato fidedigno
- **Formato de Renuncia y Término Anticipado de Seguro V3**: Reescrita completamente la carta de corte para Banco Santander como copia fidedigna del formato oficial.
  - Texto legal actualizado: "viene a comunicar formalmente a esa Compañía Aseguradora la renuncia expresa al seguro, incluyendo todas sus coberturas asociadas."
  - Nuevo campo **Nº de Póliza** obligatorio en el formulario de generación (solo para Santander).
  - **3 páginas de documentos adjuntos**: Cédula de identidad legalizada, Certificado Notarial y Certificado del Conservador de Bienes Raíces (imágenes estáticas idénticas para todos los casos).
  - Reemplazadas las imágenes anteriores de cédula (frente/dorso) por los 3 nuevos documentos del formato oficial.

#### Eliminación de alerta urgente del sidebar
- **Removida alerta roja pulsante** del menú lateral en el ítem "Operación".
  - Ya no se muestra badge con conteo de documentos recibidos ni pagos programados en el sidebar.
  - Eliminado tooltip con desglose de alertas urgentes.
  - El hook `useUrgentAlerts` permanece disponible para uso futuro si se requiere.

#### Corrección de exportación Excel en modo histórico
- **Exportación respeta filtros activos**: Al navegar desde Operación con filtro multi-estado (ej: "En Proceso Operativo"), la exportación a Excel ahora exporta exactamente los registros filtrados localmente.
  - Antes: el botón mostraba "352" pero exportaba toda la base de datos.
  - Ahora: sin selección manual, exporta el dataset filtrado completo; con selección, exporta solo las filas seleccionadas.
  - Nuevo prop `historicalStatusMode` en `ExportToExcelDialog` para controlar el comportamiento.

#### Corrección de filtro multi-estado en Solicitudes
- **Filtro por múltiples estados funcional**: Al hacer clic en la caluga "En Proceso Operativo" desde Operación, el listado de Solicitudes ahora muestra correctamente las solicitudes en los 5 estados agrupados.
  - Causa: el guardrail local hacía comparación estricta (`===`) contra un string con comas en lugar de tratarlo como lista.
  - Solución: el filtro local ahora divide `status` por comas y verifica pertenencia con `.includes()`.

---

### Versión 2.3.1 - 2026-02-20

#### Página Operación — Caluga "En Proceso Operativo"
- **Nueva caluga destacada** en el pipeline de solicitudes (tab Resumen) que muestra el total de solicitudes en proceso operativo activo.
  - Agrupa: **Documentos Recibidos + Ingresadas + Aprobadas + Pago Programado + Pagadas**.
  - Diseño diferenciado: banner con gradiente azul-púrpura, textura de puntos, sombra profunda y número en tipografía bold 4xl para destacar visualmente sobre el resto de las calugas.
  - Desglose compacto: chips individuales por cada etapa incluida con su conteo, visibles directamente en el banner.
  - **Tooltip explicativo detallado**: al hacer hover muestra el propósito del indicador ("venta potencial del período"), el conteo por etapa con su descripción operativa y una nota aclaratoria sobre qué estados no se incluyen (En calificación y Rechazadas).
  - El valor respeta el filtro de fechas activo, siendo consistente con el resto del pipeline.

---

### Versión 2.3.0 - 2026-02-20

#### Página de Ajustes — Rediseño y nueva sección Tasas
- **Navegación tipo sidebar**: Rediseño completo con panel lateral fijo y área de contenido dinámica, escalable para futuras secciones.
  - Grupos de navegación: **Operación** (Objetivos por etapa, Plan de cumplimiento) y **Cálculos** (Tasas para Cálculo).
  - Breadcrumb sticky en el encabezado del contenido para orientación contextual.
  - Ítem activo destacado con `bg-primary text-primary-foreground` y flecha indicadora.
- **Nueva sección "Tasas para Cálculo"** (grupo Cálculos, read-only con badge "Edición próximamente"):
  - Tab **Desgravamen bancario**: Tabla interactiva con heatmap de colores (verde → rojo) por monto de crédito, plazo (cuotas) y tramo de edad. Selector de banco y toggle de edad 18–55 / 56+ con estado activo claramente visible.
  - Tab **Desgravamen TDV**: Tabla con los 2 tramos oficiales (Tramo 1: hasta 55 años `0.2970400%`, Tramo 2: desde 56 años `0.3737900%`), expresados en porcentaje con 7 decimales.
  - Tab **Cesantía**: Tabla comparativa Banco vs TDV con los 5 tramos de monto. Nueva columna "Ahorro TDV" con el diferencial porcentual promedio por institución. Tooltip por celda con el % de ahorro exacto del tramo al hacer hover.
  - **Exportación a Excel**: Workbook multi-hoja con datos de Cesantía (todos los bancos + TDV) y Desgravamen (por banco + TDV).
- **Layout expandido**: `max-w-5xl` para acomodar tablas anchas sin generar scroll horizontal no deseado.

#### Página Dashboard — Mejoras de datos y visualización
- **Fuente de datos unificada**: El Dashboard ahora consume el mismo caché de solicitudes que la página Operación (`useAllRefunds`), eliminando llamadas duplicadas a la API y garantizando consistencia entre ambas vistas.
- **Filtrado por fecha con zona horaria**: Implementado `filterByLocalDate` con extracción directa del string ISO (`createdAt.split('T')[0]`) para evitar desplazamientos por conversión UTC en zona horaria Chile.
- **Fases del flujo visual**: Visualización de solicitudes agrupadas en 4 fases del pipeline (Captación, Revisión y Docs, Gestión Bancaria, Salidas) con colores semánticos por fase (violeta, ámbar, azul, rojo).
  - Cada etapa es clickeable y navega a `/refunds` pre-filtrado por estado y rango de fecha.
  - Tooltips descriptivos por etapa explicando su significado operacional.
- **Sub-métricas de etapas críticas**:
  - **En calificación**: Consulta mandatos firmados vía Experian en lotes de 10, mostrando conteo de firmados vs pendientes.
  - **Pago programado**: Muestra cuántas solicitudes tienen datos bancarios cargados vs pendientes.
- **KPIs de resumen**: Total solicitudes, pagadas, en proceso, monto total pagado y tasa de conversión (pagadas / total sin leads iniciales).
- **Gráficos temporales con granularidad**: Series de solicitudes ingresadas y montos pagados por día/semana/mes, con presets de fecha rápidos (Hoy, Ayer, Esta semana, Último mes, Mes actual).
- **Gráfico de distribución por estado**: Pie chart y bar chart intercambiables mostrando la distribución porcentual de todas las solicitudes en el período.

#### Página Operación — Mejoras en tab Resumen
- **Navegación contextual desde KPIs**: Cada tarjeta de estado en el resumen es clickeable y navega a `/refunds` pre-filtrado por estado y fechas del filtro activo, manteniendo consistencia con el período seleccionado.
- **Selector de tipo de gráfico**: Toggle Pie / Barra en la distribución por estado para flexibilidad de visualización.
- **Integración de fechas en filtros de navegación**: Los links generados desde Operación incluyen siempre `from` y `to` del filtro activo, garantizando que el listado de solicitudes refleje exactamente el período analizado.

---


### Versión 2.2.3 - 2026-02-19

#### Carta de Corte Banco Santander - Imágenes de Cédula
- **Segunda hoja con cédula de identidad**: La carta de corte para Banco Santander ahora incluye una segunda página con las imágenes de la cédula de identidad del representante (Cristian Nieto Gavilán).
  - Imágenes estáticas (frente y dorso) adjuntas directamente al PDF generado.
  - Segunda página siempre presente en el documento Santander, tanto en vista previa como en PDF descargado.

---

### Versión 2.2.2 - 2026-02-12

#### Corrección de Fechas (Timezone)
- **Fix de fecha de nacimiento**: Corregido bug donde la fecha de nacimiento se mostraba un día menos en la vista de detalle, previsualización de certificados y PDFs.
  - Causa: `new Date("1976-02-02T00:00:00.000+00:00")` en zona horaria Chile (UTC-3/4) se desplazaba al día anterior.
  - Solución: Extracción directa de componentes de fecha desde el string ISO (`YYYY-MM-DD`) sin pasar por `new Date()`.
  - Aplicado en: Vista de detalle, Certificado Desgravamen, Certificado Cesantía, Certificado Banco de Chile y `formatDate` global.

---

### Versión 2.2.1 - 2026-02-10

#### Notificaciones por Correo en Cambios de Estado
- **Envío automático de correos**: Al cambiar el estado de una solicitud a SUBMITTED, PAYMENT_SCHEDULED, REJECTED, PAID o DOCS_RECEIVED, se envía una notificación por correo electrónico.
  - Destinatario: `dalia.mardones@tedevuelvo.cl`
  - Integración vía webhook n8n: `https://gary-tester.app.n8n.cloud/webhook/6f73e927-434b-4a37-9e66-d72a905e5b53`

#### Mejoras en Exportación Excel
- **Columnas removidas**: Eliminadas "Prima Mensual Desgravamen Banco" y "Prima Mensual Cesantía Banco" de la exportación Excel.

#### Mejoras en Edición de Solicitudes
- **Montos de devolución en snapshot**: Agregados campos "Monto estimado devolución" y "Monto real devolución" al editor de snapshot.
  - Pre-llenado automático de monto real desde `statusHistory` (entradas `payment_scheduled` o `paid`).
  - Campos root-level enviados directamente al backend, separados del `calculationSnapshot`.

---

### Versión 2.2.0 - 2026-02-06

#### Mejoras en Módulo Call Center
- **Columnas de fechas de estado**: Agregadas columnas "Fecha Docs Pendientes" y "Fecha Docs Recibidos" en la tabla de solicitudes del Call Center.
  - Extraen la fecha más reciente del `statusHistory` en que la solicitud pasó a cada estado.
  - Visibles exclusivamente en la vista Call Center (no en Solicitudes).

- **Restricción de cambio de estado**: El usuario de Call Center (`admin@callcenter.cl`) solo puede cambiar solicitudes a los estados: Cancelado, Documentos pendientes y Documentos recibidos.

#### Mejoras en Exportación Excel
- **Nuevas columnas de fechas de estado**: La exportación a Excel ahora incluye "Fecha Docs Pendientes" y "Fecha Docs Recibidos".
  - Extraídas del `statusHistory` con búsqueda case-insensitive en campos `to` y `status`.

#### Correcciones en Edición de Solicitudes
- **Fix de timezone en fecha de nacimiento**: Corregido el bug donde la fecha de nacimiento se mostraba un día menos al editar.
  - Se añade `T12:00:00` al enviar fechas al backend para evitar desplazamiento por conversión UTC.
  - Se usan getters locales (`getFullYear`, `getMonth`, `getDate`) en lugar de `.slice(0, 10)` para poblar los inputs de fecha.
- **Fix de datos no reflejados tras edición**: Corregido el envío duplicado de `birthDate` como campo top-level que sobrescribía el valor correcto del `calculationSnapshot`.

---

### Versión 2.1.9 - 2026-02-06

#### Modo Histórico "Estado en fecha" en Solicitudes
- **Filtrado por estado histórico en rango de fechas**: El toggle "Estado en fecha" permite buscar solicitudes que estuvieron en un estado determinado durante un rango de fechas.
  - Recorre el `statusHistory` de cada solicitud para determinar si el estado objetivo estuvo activo en algún momento dentro del rango [Desde, Hasta].
  - Ejemplo: filtrar por "En calificación" entre 06/01/2026 y 06/02/2026 muestra todas las solicitudes que pasaron por ese estado en ese período.
  - Obtención de datos completa con paginación paralela (lotes de 5, máx. 100 por página) para superar el límite del backend.

- **Paginación local en modo histórico**: Los resultados filtrados localmente se paginan en páginas de 20 elementos.
  - Navegación entre páginas funcional con controles estándar.
  - La exportación a Excel mantiene el dataset completo (sin paginar) para no perder información.

- **Ícono ArrowRightLeft en estados**: Nuevo ícono ↔️ junto al badge de estado cuando el estado actual de la solicitud difiere del estado filtrado.
  - Tooltip con el estado actual al pasar el mouse.
  - Reemplaza el ícono de reloj (Clock) por mayor claridad semántica.

- **Banner informativo de modo histórico**: Banner azul prominente indicando que el modo histórico está activo.
  - Muestra la fecha de corte seleccionada.
  - Botón de cierre rápido para desactivar el modo.

#### Edición de Solicitudes (Admin)
- **Edición parcial de datos**: Botones "Editar" en las secciones de Datos del Cliente, Información Bancaria y Snapshot.
  - Endpoint PATCH `/api/v1/refund-requests/admin/:publicId/update`.
  - Envío de solo campos modificados (payload parcial).
  - Confirmación detallada por categoría de campos actualizados.

---

### Versión 2.1.8 - 2026-01-30

#### Corrección en Carátula de Certificados de Cobertura
- **Eliminado "No hay comisión"**: Removido el texto "No hay comisión" de la sección COMISIÓN TOTAL CORREDOR en las carátulas de Póliza 342 y 344.
  - Aplicado al generador genérico (GenerateCertificateDialog) para todas las instituciones.
  - Aplicado al generador específico de Banco de Chile (bancoChilePdfGenerator).
- **Cambios solo estéticos**: La lógica de generación del PDF permanece sin cambios.

---

### Versión 2.1.7 - 2026-01-30

#### Actualización de Tasas en Certificado de Cobertura (Póliza 342 Standard)
- **Tasas actualizadas**: La tabla de tasas en el PDF ahora muestra valores simplificados:
  - 18-55 años: **0,30** (antes 0,2970)
  - 56-65 años: **0,39** (antes 0,3733)
- Aplicado al generador genérico (GenerateCertificateDialog) para todas las instituciones.
- Aplicado al generador específico de Banco de Chile (bancoChilePdfGenerator).
- Ejemplo de cálculo actualizado: `$30.000.000 × 0,30/1000 × 36 = $324.000 Pesos`.
- **Cambios solo estéticos**: La lógica de cálculo de Prima Única permanece sin cambios (usa snapshot).

---

### Versión 2.1.6 - 2026-01-30

#### Actualización de Tasas en Certificado de Cobertura (Póliza 344 Prime)
- **Tasas unificadas a 0,34**: La tabla de tasas en el PDF ahora muestra 0,34 para ambos rangos de edad (18-55 y 56-65).
  - Aplicado al generador genérico (GenerateCertificateDialog) para todas las instituciones.
  - Aplicado al generador específico de Banco de Chile (bancoChilePdfGenerator).
  - El ejemplo de cálculo de prima actualizado: `$30.000.000 × 0,34/1000 × 36 = $367.200 Pesos`.
- **Cambios solo estéticos**: La lógica de cálculo de Prima Única permanece sin cambios (usa snapshot).

---

### Versión 2.1.5 - 2026-01-29

#### Correcciones en Cálculo de Prima Única (Certificado de Cobertura)
- **Prima Única desde snapshot**: El cálculo de la Prima Única ahora utiliza directamente los valores del snapshot de cálculo.
  - Fórmula: `Nueva Prima Mensualizada × Cuotas Pendientes` (extraídos del `calculationSnapshot`).
  - Aplicado a Póliza 342 (Standard) y Póliza 344 (Prime) para todos los bancos.
  - Aplicado específicamente a los certificados de Banco de Chile (ambas pólizas).
  - Fallback a cálculo tradicional con TBM si no hay datos del snapshot.
  - La TBM mostrada en el UI se deriva inversamente de la Prima Única calculada.

---

### Versión 2.1.4 - 2026-01-29

#### Correcciones en Certificado de Cobertura
- **Póliza 344 (Prime) - Saldo Insoluto corregido**: Corregido el certificado para mostrar "Saldo Insoluto" en lugar de "Monto Inicial del Crédito".
  - Campo de datos ahora muestra "Saldo Insoluto*" con el valor correcto del formulario.
  - Fórmula actualizada: `TC/1000 × SI × Nper` (antes usaba MCI).
  - Explicación de la fórmula actualizada para reflejar "SI: Saldo Insoluto" en lugar de "MCI: Monto del crédito inicial".

---

### Versión 2.1.3 - 2026-01-29

#### Mejoras en Exportación Excel de Solicitudes
- **Exportación completa sin selección**: El botón "Exportar a Excel" ahora exporta todas las solicitudes cuando no hay selección.
  - Sin selección: Descarga todo el dataset usando paginación paralela (lotes de 10 páginas, 100 registros cada una).
  - Con selección: Exporta solo las solicitudes seleccionadas.
  - Barra de progreso visible durante la descarga de datos.
  - Advertencia visual cuando hay más de 100 registros a exportar.

#### Mejoras en Módulo Operación (Segmentos)
- **Nuevo KPI Prima Total Promedio**: Reemplazado "Monto en Pipeline" por "Prima Total Promedio".
  - Fórmula: Promedio de (prima mensual × cuotas pendientes).
  - Solo considera solicitudes activas + pagadas con datos válidos.
  - Tooltip descriptivo con la fórmula utilizada.

---

### Versión 2.1.2 - 2026-01-28

#### Mejoras en Certificado de Cobertura Banco de Chile
- **Beneficiario irrevocable corregido**: Corregida la visualización del beneficiario irrevocable en los certificados de cobertura del Banco de Chile.
  - Póliza 342 y 344: El nombre y RUT del beneficiario irrevocable ahora se muestran correctamente en la sección "Detalle de Coberturas".
  - Póliza 342 y 344: Corregida la sección de fallecimiento para mostrar los datos del beneficiario ingresado en lugar de datos del banco.
  - Campos con formato visual consistente usando cajas delimitadas.

---

### Versión 2.1.1 - 2026-01-28

#### Mejoras en Filtros de Solicitudes
- **Filtro de origen a backend**: El filtro por origen (Directo/Alianza) ahora envía el parámetro `isPartner` al servidor.
  - `isPartner=0` para solicitudes directas.
  - `isPartner=1` para solicitudes de alianza.
  
- **Filtro de datos bancarios a backend**: El filtro de estado de pago ahora envía el parámetro `hasBankInfo` al servidor.
  - `hasBankInfo=1` para solicitudes con datos bancarios (Listo).
  - `hasBankInfo=0` para solicitudes sin datos bancarios (Pendiente).

---

### Versión 2.1.0 - 2026-01-23

#### Mejoras en Calculadora
- **Búsqueda en selector de institución**: El combo de instituciones financieras ahora permite buscar escribiendo el nombre del banco.
  - Implementado con componente Combobox (Command + Popover).
  - Filtrado en tiempo real mientras el usuario escribe.
  - Mejora la experiencia de usuario al tener muchas instituciones.

- **Nuevas instituciones financieras**: Agregadas 5 nuevas instituciones al selector.
  - **Lider BCI**: Usa las mismas tasas que BCI (producto conjunto Lider/Walmart y BCI).
  - **Cencosud**: Banco Cencosud Scotiabank.
  - **Forum**: Financiera Forum.
  - **Tanner**: Tanner Servicios Financieros.
  - **Cooperativas**: Opción genérica para cooperativas de ahorro.

- **Corrección de mapeo de instituciones**: Validación y corrección de todas las instituciones financieras.
  - Agregado mapeo faltante para "Banco Security" en datos de cesantía.
  - Agregado mapeo para "Itaú - Corpbanca" (BANCO ITAU-CORPBANCA).
  - Total de 17 instituciones ahora disponibles con soporte completo para desgravamen y cesantía.

#### Generador de Certificado de Cesantía
- **Nuevo certificado de cesantía**: Implementado generador de PDF para certificados de seguro de cesantía.
  - Formato de dos páginas similar al certificado de desgravamen.
  - Datos dinámicos del asegurado, ejecutivo y seguro.
  - Cálculo automático de prima neta basado en monto del crédito y tasa escalonada de cesantía.
  - Formulario de edición con campos organizados: Nombres, Apellido Paterno, Apellido Materno.
  - Parsing inteligente del nombre completo respetando el orden correcto.

#### Mejoras en Lista de Solicitudes
- **Nueva columna "Tipo Seguro"**: Agregada columna que muestra el tipo de seguro de cada solicitud.
  - Detección automática: Desgravamen (violeta), Cesantía (teal) o Ambos.
  - Basado en el campo `calculationSnapshot.insuranceToEvaluate`.
  - Visible tanto en vista desktop como en vista móvil.

- **Filtro por tipo de seguro**: Nuevo filtro en la sección de filtros.
  - Opciones: Todos, Desgravamen, Cesantía, Ambos.
  - Persistencia en URL para compartir filtros.

#### Mejoras en Exportación Excel
- **Tipo de seguro en exports**: La columna "Tipo de Seguro" ahora detecta correctamente el formato mayúsculas de la API.
  - Lógica case-insensitive para detectar CESANTIA, DESGRAVAMEN o AMBOS.

---

### Versión 2.0.9 - 2026-01-07

#### Mejoras en Lista de Solicitudes
- **Nueva columna "Valor Nueva Prima"**: Agregada columna que muestra el valor total de la nueva prima.
  - Cálculo: Nueva prima mensual × Cuotas pendientes.
  - Visible tanto en vista desktop como en vista móvil.
  - Valores extraídos del snapshot de cálculo (`calculationSnapshot`).

---

### Versión 2.0.8 - 2026-01-07

#### Rediseño de Página de Login
- **Nueva interfaz profesional**: Diseño moderno con layout de dos paneles.
  - Panel izquierdo: Branding con gradiente, logo y lista de características destacadas.
  - Panel derecho: Formulario de login elegante y centrado.
  - Íconos en campos de entrada (email y contraseña).
  - Diseño completamente responsive para móvil.

- **Animaciones de entrada suave**: Implementadas animaciones CSS para mejorar la experiencia de usuario.
  - Animación fade-in en el panel de branding con delays escalonados.
  - Animación scale-in en el formulario de login.
  - Transiciones suaves en botones e inputs.

#### Mejoras en Vista de Solicitudes por Alianza
- **Nombre de alianza en título**: El título ahora muestra "Solicitudes de [nombre alianza]" en lugar del ID.
  - ID de alianza en formato corto con funcionalidad de copiado al portapapeles.
  
- **Columnas copiables**: Las columnas ID, Cliente, RUT y Email ahora permiten copiar su valor al hacer clic.
  - Ícono de copiar visible al pasar el mouse.
  - Toast de confirmación al copiar.

- **Nueva columna RUT**: Agregada columna RUT en la vista de solicitudes por alianza.

- **Filtros avanzados**: Nuevos filtros para la vista de solicitudes por alianza.
  - Filtro por Estado con todos los estados disponibles.
  - Filtro por Firma (Firmado/Pendiente).
  - Filtro por rango de fechas (Desde/Hasta) con calendario.
  - Contador de resultados filtrados.
  - Botón "Limpiar" para resetear todos los filtros.

- **Exportación mejorada**: La exportación Excel/CSV ahora incluye los datos filtrados.
  - Nuevas columnas: Firma, Pago, Gestor.
  - Nombre de archivo indica si hay filtros aplicados (`_filtrado`).
  - Estados exportados con etiquetas en español.

- **Navegación al detalle corregida**: Al abrir una solicitud desde alianza, navega correctamente a la vista de Refunds.
  - Botón "Volver" regresa a la lista de solicitudes de la alianza.

#### Correcciones
- **Fix de $NaN en montos**: El componente Money ahora muestra $0 cuando el valor es NaN o undefined.

---

### Versión 2.0.7 - 2026-01-06
- **Botón "Descargar todo"**: Nueva funcionalidad para descargar todos los documentos adjuntos de una solicitud en un archivo ZIP.
  - Botón ubicado en el header de la sección "Documentos" en la vista de detalle.
  - Descarga en paralelo de todos los archivos para mayor velocidad.
  - Archivo ZIP nombrado con el ID público de la solicitud.
  - Indicador de carga mientras se procesan los archivos.

#### Correcciones
- **Fix de error al navegar entre páginas**: Corregido error "Cannot update a component while rendering" en la lista de solicitudes.
  - Movida la llamada a `toast()` dentro de un `useEffect` para evitar actualizar estado durante el render.
  - Mejora en la estabilidad de la navegación entre páginas.

#### Mejoras en Calculadora
- **Cálculo de prima actualizado**: El cálculo de la prima ahora utiliza las cuotas pendientes en lugar de las cuotas totales.
  - Mejora la precisión del cálculo al reflejar el periodo real restante del crédito.

#### Mejoras en Exportación Excel
- **Capital Asegurado corregido**: La columna "Capital Asegurado" ahora muestra el "Saldo asegurado promedio" (`averageInsuredBalance`).
- **Formato de fechas de vigencia**: Las columnas "Vigencia Desde" y "Vigencia Hasta" ahora usan formato dd-mm-aaaa para consistencia.
- **Cálculo de Vigencia Hasta**: Ahora se calcula sumando la cantidad de cuotas pendientes a la fecha de vigencia desde.
