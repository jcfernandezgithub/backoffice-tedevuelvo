# Operación · Monitor de correos
- [x] Botón, panel, filtros, detalle, avisos y actualización en horario operacional; función segura del servidor conectada al servicio real de n8n, sin tablas ni almacenamiento.
- [x] 27 pruebas de permisos, errores y reglas; recorrido en computador y teléfono con correos simulados; conexión real verificada con la clave guardada.
- [ ] Confirmar en Preview con una sesión real de Administración y otra de Operaciones: requiere que ingrese el usuario.
- [ ] Publicar, solo después de que el usuario valide Preview.

# Versión 4.6.4 · vigencia de certificados BCI y Coopeuch

- [x] Excepción de vigencia implementada, documentada en README y login en 4.6.4.

# Versión 4.6.3 · vigencia de poderes
- [x] Usar la carátula 26438882 para todos los bancos en el resolver compartido de cartas individuales y masivas.
- [x] Documentar la regla y los anexos masivos en README; actualizar login a 4.6.3.
- [x] Tres pruebas de anexos aprobadas (34 comprobaciones); compilación correcta. Sin generar ni guardar cartas en solicitudes reales.

# Exportación CRM · solicitud backend
- [x] Preparar una versión autónoma del README para que un agente de GPT implemente la metadata de exportación, con contrato exacto, reglas, pruebas y entregables; queda pendiente que backend la desarrolle y despliegue.

# Dashboard · desglose de Call Center
- [x] Integrar el contrato `call-center-breakdown-v1` sin consultas adicionales ni directorio de usuarios en el navegador.
- [x] Mostrar tarjetas desplegables por empresa y usuarios, conservando cuenta compartida, inactivos y autores sin identificar.
- [x] Comparar empresas por key y usuarios por userId, usando cero para ausentes y «Sin base de comparación» cuando el período anterior es cero.
- [x] Aprobar 22 pruebas de contrato, compatibilidad y comparación; revisar computador/teléfono con respuestas simuladas, dos consultas con comparación y sin desborde horizontal; compilación correcta.
- [ ] Publicar y verificar con sesión autorizada, pendiente de confirmación del usuario para publicar; el sistema de cuentas externo no permite obtener sesión en el navegador de pruebas.

# Versión 4.6.0
- [x] Actualizar README y login: exportación histórica completa en Cierre Mensual, corrección de ñ/tildes en CSV y botones de documentos para CALLCENTER.

# Call Center · botones de documentos
- [x] Habilitar certificados y Carta de Corte para el rol CALLCENTER desde la vista Call Center, conservando la excepción existente del correo y los demás roles, rutas y validaciones.
- [x] Aprobar seis pruebas: CALLCENTER habilitado, cuatro roles sin ampliación y sesión ausente sin acceso; se conservan las validaciones de generación.
- [ ] Comprobar apertura de certificados y Carta de Corte con sesión CALLCENTER real: el entorno no puede obtener sesión del sistema externo.

# Certificados masivos · caracteres de planillas
- [x] Leer CSV UTF-8, Windows-1252 y UTF-16 con BOM sin perder ñ ni tildes; rechazar caracteres ya dañados y descargar el ejemplo con BOM para Excel.
- [x] Aprobar 20 pruebas de lectura/regresión y comprobar «Vicuña Mackenna» en los PDF de Banco de Chile, genérico y Chevrolet; página de notificación revisada visualmente sin caracteres extraños ni recortes, sin generar ni subir documentos reales.

# Cierre Mensual · búsqueda histórica paginada
- [x] Integrar search-historical con una consulta por página, filtros en servidor, estado al corte, timeout y cancelación, sin reconstrucción ni filtrado local.
- [x] Limitar selección a la página visible y bloquear exportaciones históricas completas sin generar archivos parciales.
- [x] Aprobar 13 pruebas de contrato/red y flujo simulado en computador/teléfono: páginas, filtros, errores, carrera de respuestas, estado desconocido y modo normal.
- [ ] Activar y verificar en producción con sesión autorizada: endpoint desplegado y historical.version=refund-status-history-v1; actualmente responde 404. La integración permanece desactivada por configuración.

# Envío de Datos al Banco desde CSV
## Orden de columnas · Altas de Cia Cesantía
- [x] Mover «Institución bancaria» y «Número de crédito» a las columnas N y O, después del mail y antes de la dirección del asegurado, sin quitar campos; cuatro pruebas de orden aprobadas.
- [ ] Confirmar el orden en un archivo generado desde Cierre mensual: requiere sesión autorizada para descargar el Excel.
## Versión 4.5.9
- [x] Separar los cambios del 03/12 en una versión propia: README y login en 4.5.9; el visor de contraseña queda documentado en 4.5.8 con su fecha original.
## Versión 4.5.8
- [x] Añadir el ojito de visualización de contraseña en el login, con estado accesible y alcance por teclado; verificado en computador y teléfono sin cambiar el envío del formulario.
- [x] Documentar el cambio en el README y actualizar la versión visible del login a 4.5.8.
## Autores del historial
- [x] Adaptar Solicitudes y Cierre Mensual al contrato aditivo de autores, sin cambiar escrituras, pagos ni datos bancarios.
- [x] Ocho pruebas de identidad aprobadas; las siete variantes del contrato revisadas en Solicitudes y Cierre Mensual, computador/teléfono y ambos temas con datos sintéticos, conservando observaciones y regreso a Información; mejorado el salto de línea de autores en teléfono.
- [ ] Verificar LOOKUP y SNAPSHOT desplegados con detalle autorizado: requiere sesión de prueba del sistema externo y confirmación de despliegue; no fabricar cambios en solicitudes reales.
## Versión 4.5.6
- [x] Registrar compatibilidad y alcance de las comprobaciones del backend en README y actualizar el login a 4.5.6.
## Versión 4.5.5
- [x] Documentar Documentos subidos de Call Center, filtros, contador semanal y aviso destacado en el README; actualizar la versión del login.
## Edición de institución
- [x] Reactivar la edición mediante catálogo en Solicitudes y Cierre Mensual, con validación y confirmación por nombre; probado con datos simulados sin modificar solicitudes reales.
- [ ] Verificar guardado con el servicio real: requiere sesión autorizada del sistema externo, no disponible en este entorno.
## Versión 4.5.4
- [x] Documentar la corrección de carga de la cédula en producción en el README y actualizar la versión del login.
## Versión 4.5.3
- [x] Documentar Alertas operativas, evaluación manual, notificaciones, directorio financiero y nueva cédula de cartas de corte en el README; actualizar la versión del login.
## Adjunto de carta de corte
- [x] Reproducir 404 de cédula en backoffice.info-tedevuelvo.cl; resolver el adjunto compartido con URL absoluta y carga CORS para PDF.
- [x] Incorporar la cédula legalizada del PDF recibido en generación individual, Cierre Mensual y proceso masivo, conservando los otros anexos.
- [x] Generar carta de prueba y revisar visualmente la página 2: cédula nueva completa, sello del 12 NOV 2026 y sin recortes; compilación correcta.
- [ ] Verificar sustitución de la carta almacenada: requiere sesión autorizada para generar y subir la nueva versión; no se modificaron documentos de solicitudes reales.
## Alertas operativas
- [x] Limitar los avisos de la campana a Sigue presente y preseleccionarlo en ambos enlaces; 26 pruebas y navegación en computador/teléfono verificadas con respuestas simuladas.
- [x] Incorporar campana con pendientes y casos propios en revisión, conservar avisos bancarios; 34 pruebas y navegación al listado/detalle verificadas con respuestas simuladas en computador/teléfono, incluidos permisos y fallo de consulta. Consulta cada minuto; validación real incluida en el pendiente de acceso autorizado existente.
- [x] Simplificar bandeja y mostrar panorama con porcentajes por tipo de casos sin cerrar; filtros de estado/tipo y detalle verificados en 1468 y 390 px con respuestas simuladas, 41 pruebas aprobadas sin cambiar detección; validación real sigue pendiente de sesión autorizada.
- [x] Evitar pantalla en blanco por estado incompatible durante actualizaciones en vivo: reinicio seguro del control de evaluación; cambio de hooks con sesión simulada, flujo completo y 39 pruebas verificados sin errores.
- [x] Integrar evaluación manual ADMIN con confirmación, recuperación, clave conservada, seguimiento y renovación del corte únicamente tras éxito; 39 pruebas y pantalla en computador/teléfono verificadas con respuestas simuladas, sin iniciar evaluaciones reales.
- [ ] Verificar evaluación manual con el servicio real: requiere sesión ADMIN autorizada y una ejecución acordada fuera del horario operativo; no hay sesión disponible en este entorno.
- [x] Adaptar situación y filtros a conditionStatus y separar configuración vigente/evaluación/detección; 32 pruebas y recarga de resumen/listado/detalle verificadas en computador/teléfono con datos simulados, sin escrituras reales. El registro del servicio confirma el caso indicado como CONFIRMED_INACTIVE y PENDING; comprobación autenticada real sigue pendiente de acceso autorizado.
- [x] Corregir lista vacía de responsables: consultar usuarios por rol antes de paginar, sin contar ni recorrer clientes.
- [x] Filtrar responsables de reasignación por rol y estado del servicio de usuarios, validar la selección antes de enviar y conservar autorización del servidor.
- [x] Destacar el motivo de detección y qué datos revisar por tipo de alerta, sin inferir el campo causante cuando el servicio no lo identifica.
- [x] Ocultar datos actuales del detalle y conservar antecedentes de detección, banco, tipo y cuenta enmascarada; 21 pruebas y revisión en computador/teléfono con datos simulados aprobadas.
- [x] Mejorar revisión de casos: banco, cuenta y tipo explícitos, estados de solicitudes en español y comparación alineada; 21 pruebas y revisión visual en computador/teléfono con datos simulados, sin cambiar detección ni pagos. Verificación real sigue pendiente de sesión autorizada.
- [x] Simplificar pantalla de alertas, separar detalles del análisis y filtros adicionales sin cambiar reglas ni servicios; 21 pruebas aprobadas y revisión visual en computador y teléfono con datos simulados, sin escrituras reales.
- [x] Mover Alertas operativas a Operación con permisos y filtros independientes; retirada del Dashboard, 34 pruebas y revisión completa en escritorio/móvil con datos simulados, sin escrituras reales.
- [x] Integrar pestaña Dashboard, corte común, permisos, filtros, evidencia e historial paginados.
- [x] Incorporar revisión segura y configuración ADMIN sin activar reglas automáticamente.
- [x] Probar contratos y permisos, conflicto con conservación de borrador, toma, comentario, resolución, historial y detalle en nueva pestaña; comprobación móvil con datos simulados, sin modificar solicitudes reales.
- [ ] Verificar alertas con datos reales: el servicio responde 401 sin autenticación; no hay sesión autorizada disponible y el README no confirma despliegue/activación. Requiere acceso de prueba autorizado y confirmar ambiente del backend.
## Entidades financieras
- [x] Mover directorio a Ajustes → Entidades financieras, quitar menú principal y conservar enlaces anteriores; nueve pruebas y navegación ADMIN/operador verificadas con respuestas simuladas.
- [x] Corregir menú oculto cuando login/renovación entregan ADMIN en objeto role en vez de arreglo roles; nueve pruebas aprobadas y navegación con formato real verificada mediante respuestas de prueba, operador sigue sin acceso.
- [x] Integrar directorio administrativo exclusivo ADMIN con listado paginado, consulta, creación, edición y eliminación confirmada; independiente de calculadora y correos.
- [x] Probar contratos, permisos, validaciones y navegación: diez pruebas aprobadas, CRUD y conflicto 409 verificados con respuestas interceptadas, operador sin acceso y móvil sin ensanchar la página; compilación correcta.
- [ ] Verificar directorio con datos reales: el endpoint desplegado responde 404 sin autenticación y no hay sesión administrativa disponible; requiere servicio desplegado y sesión autorizada. No se modificaron contactos reales.
## Columnas de listados
- [x] Incorporar barra superior siempre visible y desplazamiento horizontal inferior en Solicitudes, Cierre Mensual y Call Center. Acciones accesibles sin ensanchar la página en 1568, 1024 y 768 px con respuestas simuladas; filtros y tarjetas móviles sin cambios.
## Correos de datos bancarios
- [x] Añadir selección de todas las páginas filtradas y acceso al detalle en nueva pestaña sin perder la selección; 13 pruebas aprobadas y flujo verificado con respuestas simuladas, sin enviar correos ni modificar solicitudes reales.
- [x] Corregir identificador público en consulta y envío; tratar ya procesada como advertencia no bloqueante y diferenciar fallo previo de envío intentado. Diez pruebas aprobadas; lote con dos advertencias y un envío verificado con respuestas simuladas, sin correos reales.
- [x] Añadir pestaña con lista paginada y selección de solicitudes en Pago programado, confirmación y envío secuencial usando el servicio individual.
- [x] Probar selección, revalidación del estado, payload y detención sin reintentos; siete pruebas nuevas y cinco de regresión aprobadas; interfaz verificada con respuestas simuladas sin enviar correos reales.
- [ ] Verificar envío real: pendiente corrección del error n8n reportado y sesión con destinatarios autorizados; no se enviaron correos reales.

## Póliza mensualizada
- [x] Registrar cambios en README bajo 4.5.1 y actualizar la versión del login.
- [x] Bloquear el ingreso de la póliza Cardiff 226071739 con aviso inmediato en edición y carta de corte; impedir guardado por vías alternativas. Pruebas aprobadas y comprobación visual del formulario con datos de prueba, sin alterar solicitudes reales.

## Vista móvil Dashboard y Operación
- [x] Optimizar filtros, calugas y gráficos en móviles conservando escritorio y cálculos.
- [x] Quitar etiqueta de desarrollo del Dashboard; verificar ambas páginas en 360, 390, 768 y 1683 px con respuestas simuladas, sin sesión real.
- [x] Documentar en el README, bajo la versión 4.5.0, la integración con servicios agregados, la comparación de períodos, la vista móvil y la estabilidad de sesión.

## Integración Dashboard
- [x] Entregar directiva al backend para conservar newTotalPremium y actualizar contrato y pruebas.
- [x] Implementar cliente y presentación de los seis servicios sin recalcular primas; conservar diseño y navegación.
- [x] Incorporar consultas por sesión y bloque, cancelación, errores y actualización independiente.
- [x] Ejecutar 22 pruebas de contrato/regresión y verificar aviso de sesión vencida y regreso al login; compilación correcta, sin cambios en fuentes de Operación.
- [ ] Verificar seis servicios con sesión válida, pestañas, filtros y Operación en vivo: rutas públicas responden 404 y la sesión anterior no renueva (401).
- [ ] Confirmar prima total calculada en backend desplegado: PDF mantiene fórmula anterior; se entregó directiva, pendiente respuesta del equipo backend.

## Call Center
- [x] Incorporar Documentos subidos con consulta dedicada, contador semanal independiente, filtros y grilla compartida.
- [x] Probar fechas, contratos, errores y navegación: 27 pruebas aprobadas y flujo con respuestas simuladas verificado en computador/teléfono, incluido regreso del detalle y contador independiente.
- [ ] Verificar Documentos subidos con solicitudes reales: servicio reconoce la consulta y responde 401 sin sesión; requiere sesión autorizada del sistema externo, no disponible en este entorno.
- [x] Presentar el desglose por seguro con calugas alineadas a los indicadores actuales, sin modificar los cálculos.
- [x] Mantener totales y añadir desglose por seguro de gestionadas, primas y ticket; siete pruebas aprobadas y sumas verificadas con el último cruce real.
- [ ] Verificación visual autenticada del desglose: la sesión de prueba no pudo abrir Dashboard; pendiente acceso de prueba válido.
- [x] Excluir re-gestiones del conteo, primas, ticket y gráfico; cinco pruebas aprobadas y regla verificada con datos reales del último cruce.

## Envío bancario
- [x] Forzar Ingresado → Documentos recibidos y registrar proceso masivo y usuario en cada cambio masivo; quince pruebas aprobadas, sin ejecutar envíos reales.
- [x] Consultar el estado posterior al cambio y permitir actualizar resultados sin repetir el envío; cubrir transición diferida y estado intermedio con pruebas.
- [x] Omitir validaciones con IA exclusivamente en Envío de Datos al Banco; nueve pruebas aprobadas, sin envíos bancarios reales.
- [x] Agregar pestaña, carga y revisión de solicitudes con validación del flujo individual.
- [x] Ejecutar cambios a Documentos recibidos secuencialmente, con confirmación y resultados sin reintentos automáticos.
- [x] Probar reglas y verificar la pantalla con respuestas simuladas; distinguir cambio de estado de finalización bancaria.
- [x] Renombrar la pestaña y mostrar cliente, RUT y entidad bancaria en revisión y resultados.
- [ ] Verificar envío bancario real: requiere sesión administrativa y solicitudes autorizadas; no se realizaron envíos reales.
## Validación de pagos con nómina del banco
- [x] Reutilizar sexo guardado en certificados masivos y omitir con aviso específico solicitudes sin sexo válido guardado ni informado en el CSV, antes de asignar folio o generar archivos.
- [x] Corregir carga de Certificados de Cobertura: solo publicId es columna obligatoria; aceptar archivos con columnas opcionales omitidas y conservar validaciones de generación.
- [x] Hacer opcional nroOperacion en el CSV de Certificados de Cobertura y reutilizar el número de operación guardado; omitir filas sin dato en ambas fuentes.
- [x] Validar carga_tdv contra nómina PDF (RUT + monto, referencia «Pagado»), predefinida y con opción de continuar sin nómina.
- [ ] Probar con sesión real en Procesos masivos → Pagos.
## Columnas de cruce con el CRM en Exportar a Excel
- [x] Pedir includeExportMetadata=true en todas las páginas de la exportación general (Solicitudes y Cierre Mensual) y agregar las tres columnas al final.
- [ ] Descargar un Excel real tras publicar y confirmar que el servidor entrega los tres datos: requiere sesión iniciada.
## Prioridad comercial en Call Center › Documentos subidos
- [x] Requerimiento para backend con fórmula cc-priority-v1, métricas de conversión y orden global antes de paginar.
- [x] Integrar el contrato del backend: columna de prioridad con detalle, orden y filtro por nivel en el servidor, exportación con instantánea única.
- [ ] Probar con sesión real en Call Center › Documentos subidos (orden, filtro por nivel y Excel).
- [x] Catálogo confirmado: cédula frontal, cédula trasera y mandato firmado; carta de corte excluida del puntaje.
- [x] Adaptar explicación a cc-priority-v2, nombres de documentos del cliente, renovación de caché y exportación sin mezclar versiones ni instantáneas.
- [ ] Confirmar despliegue de cc-priority-v2 en backend y verificar pendientes, ranking y Excel con sesión real; la entrega confirma implementación local, no despliegue.
