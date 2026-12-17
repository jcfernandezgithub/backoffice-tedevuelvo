import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { FileSpreadsheet, Download, Loader2 } from 'lucide-react'
import { RefundRequest } from '@/types/refund'
import { toast } from '@/hooks/use-toast'
import { exportXLSX } from '@/services/reportesService'
import { RefundStatus } from '@/types/refund'
import { getInstitutionDisplayName } from '@/lib/institutionHomologation'
import { computeBreakdown } from '@/lib/insuranceBreakdownUtils'
import { formatCLPNumber } from '@/lib/formatters'
import { derivePremiumsFromSnapshot } from '@/lib/snapshotPremiums'
import { useExportAllRefunds, ExportAllResult } from '../hooks/useExportAllRefunds'
import { SearchParams } from '@/services/refundAdminApi'
import { AdminQueryParams } from '@/types/refund'
import { Progress } from '@/components/ui/progress'
import { exportMetadataCells, hasExportMetadata } from '@/lib/refundExportMetadata'

const statusLabels: Record<RefundStatus, string> = {
  simulated: 'Simulado',
  requested: 'Solicitado',
  qualifying: 'En calificación',
  docs_pending: 'Documentos pendientes',
  docs_received: 'Documentos recibidos',
  submitted: 'Ingresado',
  approved: 'Aprobado',
  rejected: 'Rechazado',
  payment_scheduled: 'Pago programado',
  paid: 'Pagado',
  canceled: 'Cancelado',
  datos_sin_simulacion: 'Datos (sin simulación)',
}

interface ExportToExcelDialogProps {
  refunds: RefundRequest[]
  totalCount: number
  partnerNameMap?: Record<string, string>
  gestorNameMap?: Record<string, string>
  mandateStatuses?: Record<string, any>
  selectedRefunds?: Set<string>
  searchFilters?: SearchParams
  listFilters?: AdminQueryParams
  useSearchEndpoint?: boolean
  historicalStatusMode?: boolean
  allPagesRefunds?: RefundRequest[]
}

export function prepareExcelData(
  refunds: RefundRequest[],
  partnerNameMap: Record<string, string>,
  gestorNameMap: Record<string, string>,
  mandateStatuses: Record<string, any>,
  options: { historical?: boolean; crmColumns?: boolean } = {}
) {
  const roundExcelNumber = (value: number) => Math.round((value + Number.EPSILON) * 1000) / 1000
  const formatExcelAmount = (value: number | string) => {
    if (value === null || value === undefined || value === '') return ''

    const numericValue = typeof value === 'string' ? Number(value.replace(',', '.')) : value
    if (Number.isNaN(numericValue)) return String(value)

    return formatCLPNumber(roundExcelNumber(numericValue))
  }

  return refunds.map((refund) => {
    const calculation = refund.calculationSnapshot || {}
    const rut = refund.rut || ''

    // Derivar primas en vivo (capa defensiva: si el snapshot está stale,
    // recalcula usando saldo confirmado actual × tasa).
    const derived = derivePremiumsFromSnapshot(calculation, refund.institutionId)

    // Calcular prima neta (sin IVA 19%)
    const primaBruta = derived.newMonthlyPremium || calculation.newMonthlyPremium || 0
    const primaNeta = Math.round(primaBruta / 1.19)
    
    // Fechas
    const createdDate = new Date(refund.createdAt)
    const formattedCreatedAt = createdDate.toLocaleDateString('es-CL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
    
    // Tipo de seguro (detectar correctamente mayúsculas/minúsculas)
    const insuranceToEvaluate = (calculation.insuranceToEvaluate || '').toUpperCase()
    const tipoSeguro = insuranceToEvaluate === 'CESANTIA' || insuranceToEvaluate.includes('CESANT')
      ? 'Cesantía' 
      : insuranceToEvaluate === 'DESGRAVAMEN' || insuranceToEvaluate.includes('DESGRAV')
      ? 'Desgravamen'
      : insuranceToEvaluate === 'AMBOS' || insuranceToEvaluate.includes('BOTH')
      ? 'Ambos'
      : 'N/A'
    
    // Institución financiera (con homologación)
    const institucion = getInstitutionDisplayName(calculation.financialEntity || calculation.entityName || refund.institutionId)
    
    // Mandato
    const mandateStatus = mandateStatuses[refund.publicId]
    const mandatoFirmado = mandateStatus?.hasSignedPdf === true ? 'Firmado' : 'Pendiente'
    
    // Origen y Gestor
    const origen = refund.partnerId ? (partnerNameMap[refund.partnerId] || 'Alianza') : 'Directo'
    const gestor = refund.partnerUserId ? (gestorNameMap[refund.partnerUserId] || 'N/A') : 'N/A'

    // Nuevos campos solicitados (usa valores derivados cuando aplican)
    const primaMensualActualBase = derived.currentMonthlyPremium || calculation.currentMonthlyPremium || 0
    const nuevaPrimaMensualBase = derived.newMonthlyPremium || calculation.newMonthlyPremium || 0
    const cuotasRestantes = calculation.remainingInstallments || 0
    const saldoInsoluto = calculation.averageInsuredBalance || 0
    const costoNuevoSeguroTDVBase = nuevaPrimaMensualBase * cuotasRestantes
    
    // Fecha de nacimiento - buscar en refund o en calculationSnapshot
    const birthDateValue = refund.birthdate || calculation.birthDate || calculation.birthdate || null
    let fechaNacimiento = 'N/A'
    if (birthDateValue) {
      const parsed = new Date(birthDateValue)
      fechaNacimiento = isNaN(parsed.getTime())
        ? birthDateValue
        : parsed.toLocaleDateString('es-CL', { year: 'numeric', month: '2-digit', day: '2-digit' })
    }

    // Fechas de estado desde statusHistory
    const getStatusDate = (status: string) => {
      const entry = (refund.statusHistory as any[])
        ?.filter((e: any) => (e.to || '').toLowerCase() === status || (e.status || '').toLowerCase() === status)
        .sort((a: any, b: any) => new Date(b.at).getTime() - new Date(a.at).getTime())[0]
      if (!entry) return 'N/A'
      return new Date(entry.at).toLocaleDateString('es-CL', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    }

    // Desglose por tipo de seguro (para caso "ambos")
    const breakdown = computeBreakdown(calculation)

    // Para tipo AMBOS, sumar Desgravamen + Cesantía en columnas principales
    const isAmbos = tipoSeguro === 'Ambos' && breakdown != null
    const primaMensualActual = isAmbos
      ? (breakdown!.desgravamen.primaBanco + breakdown!.cesantia.primaBanco)
      : primaMensualActualBase
    const nuevaPrimaMensual = isAmbos
      ? (breakdown!.desgravamen.primaTDV + breakdown!.cesantia.primaTDV)
      : nuevaPrimaMensualBase
    const primaBrutaTotal = isAmbos ? nuevaPrimaMensual : primaBruta
    const primaNetaTotal = Math.round(primaBrutaTotal / 1.19)
    const costoNuevoSeguroTDV = isAmbos
      ? (breakdown!.desgravamen.primaTotalTDV + breakdown!.cesantia.primaTotalTDV)
      : costoNuevoSeguroTDVBase
    const montoEstimadoCLP = isAmbos
      ? (breakdown!.desgravamen.devolucion + breakdown!.cesantia.devolucion)
      : (refund.estimatedAmountCLP || 0)
    const tipoDetalle = isAmbos ? 'Desgravamen + Cesantía' : tipoSeguro

    return {
      // === DATOS DEL CLIENTE ===
      'ID Público': refund.publicId,
      'ID Interno': refund.id,
      'Nombre Completo': refund.fullName || 'N/A',
      'RUT': rut,
      'Email': refund.email || 'N/A',
      'Teléfono': refund.phone || 'N/A',
      'Fecha de Nacimiento': fechaNacimiento,
      
      // === ESTADO Y GESTIÓN ===
      ...(options.historical
        ? {
            'Estado': refund.statusAtDate
              ? statusLabels[refund.statusAtDate as RefundStatus] || refund.statusAtDate
              : 'No determinado',
            'Estado actual': statusLabels[(refund.currentStatus ?? refund.status) as RefundStatus] || refund.currentStatus || refund.status,
          }
        : { 'Estado': statusLabels[refund.status as RefundStatus] || refund.status }),
      'Mandato': mandatoFirmado,
      'Origen': origen,
      'Gestor': gestor,
      
      // === DATOS DEL CRÉDITO ===
      'Institución Financiera': institucion,
      'Nº Póliza': calculation.nroPoliza || 'N/A',
      'Número del certificado (Folio)': (calculation as any).nroFolio || (refund as any).nroFolio || 'N/A',
      'Nº Crédito': calculation.nroCredito || 'N/A',
      'Tipo de Seguro': tipoSeguro,
      'Tipo (Detalle)': tipoDetalle,
      'Monto Total Crédito': formatExcelAmount(calculation.totalAmount || 0),
      'Cuotas Pagadas': calculation.installmentsPaid || 0,
      'Cuotas Restantes': cuotasRestantes,
      
      // === CÁLCULOS DE PRIMAS Y SEGUROS ===
      'Prima Mensual Actual': formatExcelAmount(primaMensualActual),
      'Porcentaje Prima Actual vs Prima TDV': primaMensualActual > 0 
        ? `${Math.round((nuevaPrimaMensual / primaMensualActual) * 100)}%`
        : '0%',
      'Prima Antigua': formatExcelAmount(calculation.oldMonthlyPremium || 0),
      'Prima Nueva': formatExcelAmount(primaBrutaTotal),
      'Prima Neta (sin IVA)': formatExcelAmount(primaNetaTotal),
      'Saldo Insoluto': formatExcelAmount(saldoInsoluto),
      'Costo Nuevo Seguro TDV': formatExcelAmount(costoNuevoSeguroTDV),

      // === DESGLOSE DESGRAVAMEN / CESANTÍA ===
      'Prima Total Desgravamen TDV': breakdown?.desgravamen.primaTotalTDV != null ? formatExcelAmount(breakdown.desgravamen.primaTotalTDV) : '',
      'Devolución Desgravamen': breakdown?.desgravamen.devolucion != null ? formatExcelAmount(breakdown.desgravamen.devolucion) : '',
      'Prima Total Cesantía TDV': breakdown?.cesantia.primaTotalTDV != null ? formatExcelAmount(breakdown.cesantia.primaTotalTDV) : '',
      'Devolución Cesantía': breakdown?.cesantia.devolucion != null ? formatExcelAmount(breakdown.cesantia.devolucion) : '',
      
      // === AHORROS Y MONTOS ===
      'Ahorro Mensual': formatExcelAmount(calculation.savingsPerMonth || 0),
      'Ahorro Total': formatExcelAmount(calculation.totalSavings || 0),
      'Monto Estimado CLP': formatExcelAmount(montoEstimadoCLP),
      'Monto Real Devolución': (() => {
        const topLevel = Number((refund as any).realAmount || 0)
        if (topLevel > 0) return formatExcelAmount(topLevel)
        const entry = refund.statusHistory?.slice().reverse().find((e: any) => {
          const to = String(e.to).toLowerCase()
          return (to === 'payment_scheduled' || to === 'paid') && e.realAmount
        })
        return entry?.realAmount ? formatExcelAmount(Number(entry.realAmount)) : ''
      })(),
      
      // === FECHAS ===
      'Fecha Docs Pendientes': getStatusDate('docs_pending'),
      'Fecha Docs Recibidos': getStatusDate('docs_received'),
      'Fecha Pago Programado': getStatusDate('payment_scheduled'),
      'Fecha Pagada': getStatusDate('paid'),
      'Fecha de Creación': formattedCreatedAt,
      'Última Actualización': refund.updatedAt ? new Date(refund.updatedAt).toLocaleDateString('es-CL', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }) : 'N/A',
      ...(options.crmColumns ? exportMetadataCells(refund) : {}),
    }
  })
}

export function ExportToExcelDialog({ 
  refunds, 
  totalCount, 
  partnerNameMap = {}, 
  gestorNameMap = {},
  mandateStatuses = {},
  selectedRefunds = new Set(),
  searchFilters,
  listFilters,
  useSearchEndpoint = false,
  historicalStatusMode = false,
  allPagesRefunds,
}: ExportToExcelDialogProps) {
  const [open, setOpen] = useState(false)
  const { fetchAllRefunds, isExporting, progress } = useExportAllRefunds()

  const selectionSize = selectedRefunds.size
  const hasSelection = selectionSize > 0
  const exportCount = hasSelection ? selectionSize : totalCount
  

  const handleExport = async () => {
    if (historicalStatusMode) {
      toast({
        title: 'Exportación no disponible',
        description: 'Exportación del cierre histórico pendiente de habilitación',
        variant: 'destructive',
      })
      return
    }

    try {
      let dataToExport: RefundRequest[]
      let exportResult: ExportAllResult | null = null

      if (hasSelection) {
        // La selección se vuelve a leer desde el servidor para traer las columnas
        // de cruce con el CRM; se detiene apenas encuentra todas las seleccionadas.
        exportResult = await fetchAllRefunds({
          searchFilters,
          listFilters,
          useSearchEndpoint,
          onlyIds: selectedRefunds,
        })
        dataToExport = exportResult.items.filter(r => selectedRefunds.has(r.id))
      } else if (historicalStatusMode) {
        // En modo histórico los datos ya están filtrados localmente — usar directamente
        dataToExport = refunds
      } else {
        // Exportar TODO usando paginación paralela
        exportResult = await fetchAllRefunds({
          searchFilters,
          listFilters,
          useSearchEndpoint,
        })
        dataToExport = exportResult.items
      }

      if (dataToExport.length === 0) {
        toast({
          title: 'Sin datos',
          description: 'No hay solicitudes para exportar',
          variant: 'destructive',
        })
        return
      }

      // Preparar datos para Excel
      const excelData = prepareExcelData(
        dataToExport,
        partnerNameMap,
        gestorNameMap,
        mandateStatuses,
        { crmColumns: true }
      )

      const fileName = `solicitudes_export_${new Date().toISOString().split('T')[0]}_${new Date().getTime()}`
      exportXLSX(excelData, fileName)

      const crmDataMissing = dataToExport.some(r => !hasExportMetadata(r))

      if (crmDataMissing) {
        toast({
          title: 'Exportado sin los datos nuevos',
          description: 'El servidor no envió la fecha del último movimiento, el tipo del último documento ni el último comentario en todas las solicitudes. Esas tres columnas pueden venir vacías aunque el dato exista.',
          variant: 'destructive',
        })
      } else if (exportResult && exportResult.failedPages.length > 0) {
        toast({
          title: 'Exportación parcial',
          description: `Se exportaron ${dataToExport.length} de ~${exportResult.expectedTotal} solicitudes (${exportResult.failedPages.length} página(s) no respondieron). Vuelve a intentarlo para obtener el archivo completo.`,
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'Exportación exitosa',
          description: `Se exportaron ${dataToExport.length} solicitudes a Excel`,
        })
      }

      setOpen(false)
    } catch (error) {
      console.error('Error exporting:', error)
      const detail = error instanceof Error ? error.message : ''

      if (detail === 'XLSX_FALLBACK_CSV') {
        setOpen(false)
        toast({
          title: 'Exportado como CSV',
          description: 'El archivo era demasiado grande para Excel, se descargó en formato CSV con la misma información.',
        })
        return
      }

      const isBackendSortError = /sort exceeded memory limit|allowDiskUse/i.test(detail)
      toast({
        title: 'Error en la exportación',
        description: isBackendSortError
          ? 'El servidor no pudo ordenar los registros (límite de memoria de MongoDB). El backend debe agregar allowDiskUse(true) o un índice en updatedAt.'
          : 'No se pudo exportar el archivo. Inténtalo nuevamente.',
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline"
          className="gap-2"
          disabled={totalCount === 0}
        >
          <Download className="h-4 w-4" />
          Exportar a Excel ({exportCount})
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Exportar Solicitudes a Excel
          </DialogTitle>
          <DialogDescription>
            {hasSelection 
              ? `Se exportarán ${selectedRefunds.size} solicitud(es) seleccionada(s).`
              : `Se exportarán todas las ${totalCount} solicitudes con los filtros aplicados.`
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isExporting && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Descargando datos... {progress}%
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {!isExporting && (
            <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
              <p className="font-medium">El archivo incluirá:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Datos de identificación (ID, RUT, nombre, email, fecha de nacimiento)</li>
                <li>Estado de la solicitud y mandato</li>
                <li>Origen (Alianza o Directo) y Gestor</li>
                <li>Información del crédito y seguro</li>
                <li>Prima Mensual Actual, Monto Estimado, Saldo Insoluto</li>
                <li>Costo Nuevo Seguro TDV y cálculos de primas</li>
                <li>Fechas de creación y actualización</li>
                <li>Último movimiento de estado, último documento subido y último comentario del historial</li>
              </ul>
              {!hasSelection && totalCount > 100 && (
                <p className="text-amber-600 font-medium mt-2">
                  ⚠️ Se exportarán {totalCount} registros. Esto puede tomar unos segundos.
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isExporting}>
            Cancelar
          </Button>
          <Button onClick={handleExport} className="gap-2" disabled={isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Exportar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
