# TDV Analytics & Performance — Diagnóstico y propuesta (Etapa 1)

Esta etapa solo entrega la propuesta. No se cambia código ni se consulta BigQuery.

## A. Diagnóstico del proyecto actual

Comprobado en el código:
- Frontend: React 18 + Vite + React Router 6 + TanStack Query 5 + Tailwind/shadcn. Ya incluye `recharts` (gráficos) y `xlsx` (exportación).
- Backend: es una API externa propia (`VITE_API_BASE_URL` → `tedevuelvo-app-be.onrender.com/api/v1`, datos en MongoDB). Este proyecto no tiene Lovable Cloud ni Supabase activos y no tiene Edge Functions.
- Autenticación: JWT emitido por ese backend (`authService`, `apiClient`/`authenticatedFetch`). Roles derivados del backend (ADMIN, CALLCENTER, etc.).
- Autorización de pantallas: `src/lib/pageAccess.ts` + rutas protegidas + `AppSidebar` + catálogo de roles en Usuarios.
- Patrones reutilizables: Dashboard con endpoints agregados (`backofficeDashboardApi.ts`), consultas aisladas por identidad/permisos y rango, comparación de períodos (`dashboardComparison.ts` y su componente), tarjetas KPI, filtros por URL, tablas con desplazamiento horizontal, exportaciones Excel.
- Secretos: hoy solo variables públicas `VITE_*`; ningún secreto de servidor vive en este proyecto.

Supuesto (no verificable desde aquí): el backend en Render puede guardar secretos de entorno y agregar módulos/endpoints nuevos.

## B. Reutilizables
Layout, menú lateral, `pageAccess`, cliente HTTP autenticado, TanStack Query, recharts, componente de comparación, tarjetas KPI del Dashboard, tablas compartidas, exportación (CSV/Excel), formateadores CLP y fechas.

## C–E. Arquitectura recomendada (la más simple)

BigQuery se consulta **desde el backend actual**, en un módulo nuevo `analytics`. Así se reutilizan su sesión, sus roles y su forma de guardar secretos, sin agregar otra plataforma.

```text
Navegador (Analytics, solo ADMIN)
   │  GET /backoffice-analytics/<sección>?from&to&compare...  (JWT)
   ▼
Backend TDV (Render)
   ├─ valida JWT y rol ADMIN
   ├─ valida parámetros (fechas, máx. 31 días, listas cerradas)
   ├─ caché en memoria (60 min histórico / 15 min hoy) + deduplicación
   ├─ SQL predefinido y parametrizado (solo SELECT/WITH)
   ▼
BigQuery (cuenta de servicio solo lectura, maximumBytesBilled)
   ├─ analytics_504952024.events_* / events_intraday_*
   └─ google_ads.ads_*_6383455405
```

Alternativa evaluada: activar Lovable Cloud y usar el conector BigQuery desde una función de servidor. Se descarta como primera opción porque obligaría a validar el JWT del backend en otra plataforma y a duplicar la regla de roles.

## F. Estructura propuesta (frontend)
```text
src/pages/Analytics/            index + una pestaña por sección
src/components/analytics/       KpiGrid, TrendChart, FunnelChart, Heatmap, RankingTable, FreshnessBadge
src/services/backofficeAnalyticsApi.ts   cliente y validación de contrato versionado
src/lib/analytics/              formatos, comparación, exportación CSV
src/hooks/useAnalyticsQuery.ts  claves por identidad + sección + filtros
```
Backend (equipo backend): `analytics/` con controlador, catálogo de consultas SQL, validador de parámetros, caché y cliente BigQuery.

## G. Endpoints (uno por sección, consolidado)
- `GET /backoffice-analytics/summary` — KPIs, serie, ranking de campañas, embudo resumido.
- `GET /backoffice-analytics/traffic`
- `GET /backoffice-analytics/funnel` (dimensión opcional: campaña o dispositivo)
- `GET /backoffice-analytics/ads?level=campaign|adgroup|ad|keyword`
- `GET /backoffice-analytics/behavior` (mapa día × hora)
- `GET /backoffice-analytics/compare` (dos rangos)
- `GET /backoffice-analytics/freshness` (última fecha disponible por fuente)
Cada respuesta incluye `contractVersion`, `generatedAt`, `cached`, `bytesProcessed` y la marca de “preliminar”.

## H. Navegación
Nuevo ítem “Analytics” en el menú, solo ADMIN, con pestañas: Resumen · Tráfico · Embudo · Google Ads · Comportamiento · Comparador. Filtros globales arriba (rango, comparación, dispositivo, canal) con botón “Aplicar” y botón “Actualizar” con espera mínima. Cada pestaña carga sus datos solo al abrirla.

## I–J. Seguridad y permisos
- Credenciales solo en el backend (cuenta de servicio dedicada); nunca en el navegador ni en el chat.
- Roles mínimos: `BigQuery Job User` en el proyecto que ejecuta las consultas y `BigQuery Data Viewer` solo sobre los dos datasets. Sin roles de edición ni de administración.
- Sin SQL desde el frontend; solo plantillas fijas con parámetros con tipo; dimensiones y niveles desde listas cerradas.
- Respuestas solo agregadas; sin `user_pseudo_id`, RUT, nombres, correos ni teléfonos. Umbral mínimo de agregación para segmentos pequeños.
- Errores genéricos al navegador; detalle solo en el registro del servidor.

## K–L. Costos y caché
- Siempre `_TABLE_SUFFIX BETWEEN` en GA4, columnas explícitas, agregación en BigQuery, `maximumBytesBilled` configurable y prueba en seco (`dryRun`) en desarrollo.
- Unión de tablas diarias e intraday sin solaparse: intraday solo para días sin tabla diaria.
- Caché en memoria del backend con las duraciones indicadas y deduplicación de consultas en curso. Limitación: se pierde al reiniciar el servidor y no se comparte entre instancias (aceptable; no se persiste nada).
- Caché en el navegador con TanStack Query; sin actualización automática.

## M. Riesgos y dependencias
- Depende del equipo backend para el módulo y la cuenta de servicio.
- Nombres reales de eventos del onboarding aún no confirmados (solo `step_view_1..3`).
- “Solicitudes finalizadas” reales viven en MongoDB, no en BigQuery: la conversión publicitaria no equivale a una solicitud efectiva y se mostrarán por separado.
- Datos de GA4 desde el 22/11/2026: comparaciones anteriores no posibles.
- Ubicación (región) de los datasets debe coincidir en las consultas.
- Monedas: confirmar la moneda de la cuenta de Google Ads.

## N. Lo que necesito de ustedes
1. ID del proyecto de Google Cloud que ejecuta y paga las consultas, y región de los datasets.
2. Confirmación de que el backend en Render puede alojar el módulo y el secreto.
3. Lista de eventos del onboarding (o permiso para validarlos con las consultas de la sección O).
4. Moneda de la cuenta de Google Ads y límite de bytes por consulta.
5. Definición de “solicitud finalizada” (evento GA4 de confirmación o dato real del backend).

## O. Consultas de descubrimiento (solo lectura)
```sql
SELECT table_name FROM `PROY.analytics_504952024.INFORMATION_SCHEMA.TABLES` ORDER BY table_name;
SELECT table_name, column_name, data_type FROM `PROY.google_ads.INFORMATION_SCHEMA.COLUMNS` WHERE table_name LIKE 'ads_Campaign%';
SELECT event_name, COUNT(*) n FROM `PROY.analytics_504952024.events_*`
 WHERE _TABLE_SUFFIX BETWEEN @d1 AND @d2 GROUP BY event_name ORDER BY n DESC;
SELECT MIN(segments_date), MAX(segments_date), SUM(metrics_cost_micros)/1e6
 FROM `PROY.google_ads.ads_CampaignBasicStats_6383455405` WHERE segments_date BETWEEN @d1 AND @d2;
```
Todas con `maximumBytesBilled` y `dryRun` previo.

## P. Plan por fases
1. Descubrimiento: consultas de la sección O y diccionario de eventos y campos (backend).
2. Contrato v1 de `summary` + `freshness`; pantalla Resumen con datos simulados detrás de ADMIN.
3. Conexión real de Resumen; medir bytes y tiempos.
4. Google Ads (campaña → grupo → anuncio → palabra clave).
5. Tráfico web.
6. Embudo (tras confirmar eventos).
7. Comportamiento (mapa de calor).
8. Comparador de períodos y exportaciones CSV.
Cada fase se prueba por separado y puede publicarse sola.

## Q. Factibilidad con datos actuales
Posibles ahora: tráfico, dispositivos, canales, Google Ads completo, mapa de calor, embudo por `step_view_*`.
Requieren más información: firma, carga de documentos y confirmación (validar eventos), solicitudes reales y costo por solicitud real (dato del backend), ROAS e ingresos, Meta Ads.

## R. Costos adicionales
Solo el consumo de consultas de BigQuery (acotado con límites y caché). Sin servicios nuevos ni bases de datos. Lovable Cloud no es necesario.

## S. Confirmación
La arquitectura no crea ni modifica nada en BigQuery: no crea datasets, tablas, vistas, procedimientos ni consultas programadas, no escribe datos y no replica información a otras bases de datos.

## Detalles técnicos
- Contrato versionado `analytics-v1`; el frontend rechaza versiones distintas, como ya hace con el Dashboard.
- Claves de consulta aisladas por identidad, permisos, sección y filtros; se limpian al cerrar sesión.
- Zona horaria America/Santiago aplicada en SQL (`DATETIME(TIMESTAMP_MICROS(event_timestamp), 'America/Santiago')`).
- Tasas calculadas como cociente de totales, nunca promedio de tasas.
