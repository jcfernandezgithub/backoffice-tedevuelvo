import { useEffect, useMemo, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Download, FileSpreadsheet, Loader2, RotateCw } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { exportXLSX } from '@/services/reportesService'
import { refundAdminApi, type HistoricalSearchParams } from '@/services/refundAdminApi'
import {
  ciaDisabledReason,
  historicalExportErrorMessage,
  type HistoricalExportResult,
} from '@/lib/historicalRefundExport'
import { prepareExcelData } from './ExportToExcelDialog'
import { GenerateExcelDialog } from './GenerateExcelDialog'

interface HistoricalExportDialogProps {
  /** Copia de los filtros APLICADOS en la última búsqueda histórica. */
  filters: HistoricalSearchParams
  listedTotal: number
  partnerNameMap?: Record<string, string>
  gestorNameMap?: Record<string, string>
  mandateStatuses?: Record<string, any>
}

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return d && m && y ? `${d}/${m}/${y}` : iso
}

/**
 * Exportación completa del cierre histórico. Los datos viven solo en memoria de este
 * componente; el padre lo vuelve a montar (key) cuando cambian los filtros aplicados.
 */
export function HistoricalExportDialog({ filters, listedTotal, partnerNameMap = {}, gestorNameMap = {}, mandateStatuses = {} }: HistoricalExportDialogProps) {
  const [open, setOpen] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [result, setResult] = useState<HistoricalExportResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  const prepare = async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setPreparing(true)
    setErrorMessage(null)
    setResult(null)
    try {
      const data = await refundAdminApi.exportHistorical(filters, controller.signal)
      if (controller.signal.aborted) return
      setResult(data)
    } catch (error) {
      if (controller.signal.aborted) return
      setErrorMessage(historicalExportErrorMessage(error))
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null
        setPreparing(false)
      }
    }
  }

  const downloadExcel = () => {
    if (!result || result.items.length === 0) return
    try {
      const rows = prepareExcelData(result.items, partnerNameMap, gestorNameMap, mandateStatuses, { historical: true })
      exportXLSX(rows, `cierre_historico_${filters.from}_${filters.to}_${Date.now()}`)
      toast({ title: 'Exportación completa', description: `Se exportaron ${result.items.length} solicitudes.` })
    } catch (error) {
      if (error instanceof Error && error.message === 'XLSX_FALLBACK_CSV') {
        toast({ title: 'Exportado como CSV', description: 'El archivo era demasiado grande para Excel; se descargó en CSV con la misma información.' })
        return
      }
      toast({ title: 'Error en la exportación', description: 'No se pudo generar el archivo.', variant: 'destructive' })
    }
  }

  const filterSummary = useMemo(() => {
    const parts = [`${formatDate(filters.from)} al ${formatDate(filters.to)}`]
    if (filters.status) parts.push(`Estado: ${filters.status}`)
    if (filters.insuranceToEvaluate) parts.push(`Seguro: ${filters.insuranceToEvaluate}`)
    if (filters.q) parts.push(`Búsqueda: "${filters.q}"`)
    return parts.join(' · ')
  }, [filters])

  const items = result?.items ?? []

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && preparing) return
        setOpen(next)
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2" disabled={listedTotal === 0}>
          <Download className="h-4 w-4" />
          Exportar todo el resultado filtrado
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Exportar cierre histórico completo
          </DialogTitle>
          <DialogDescription>
            Incluye todas las solicitudes del resultado filtrado, no solo la página visible ni las filas marcadas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="rounded-lg bg-muted p-3">
            <p className="font-medium">Filtros aplicados</p>
            <p className="text-muted-foreground">{filterSummary}</p>
            {!result && <p className="mt-1 text-muted-foreground">El listado mostraba {listedTotal} solicitud(es).</p>}
          </div>

          {preparing && (
            <div className="flex items-center gap-2 text-muted-foreground" role="status">
              <Loader2 className="h-4 w-4 animate-spin" />
              Preparando exportación completa…
            </div>
          )}

          {errorMessage && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-destructive" role="alert">
              {errorMessage}
            </div>
          )}

          {result && items.length === 0 && (
            <p className="text-muted-foreground">El resultado no tiene solicitudes. No se generó ningún archivo.</p>
          )}

          {result && items.length > 0 && (
            <div className="space-y-3">
              <p>
                Resultado completo: <span className="font-semibold">{items.length} solicitud(es)</span>
                {items.length !== listedTotal && ' (los datos cambiaron desde la búsqueda; se usa el total de la exportación)'}.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="gap-2" onClick={downloadExcel}>
                  <Download className="h-4 w-4" />
                  Excel completo ({items.length})
                </Button>
                <GenerateExcelDialog
                  mode="desgravamen"
                  selectedRefunds={items}
                  scopeLabel="del resultado histórico completo"
                  disabledReason={ciaDisabledReason(filters.insuranceToEvaluate, 'desgravamen')}
                  skipDetailPrefill
                />
                <GenerateExcelDialog
                  mode="cesantia"
                  selectedRefunds={items}
                  scopeLabel="del resultado histórico completo"
                  disabledReason={ciaDisabledReason(filters.insuranceToEvaluate, 'cesantia')}
                  skipDetailPrefill
                />
              </div>
              {(['desgravamen', 'cesantia'] as const).map((mode) => {
                const reason = ciaDisabledReason(filters.insuranceToEvaluate, mode)
                return reason ? <p key={mode} className="text-xs text-muted-foreground">{reason}</p> : null
              })}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={preparing}>Cerrar</Button>
          <Button onClick={prepare} disabled={preparing} className="gap-2">
            {preparing ? <Loader2 className="h-4 w-4 animate-spin" /> : result || errorMessage ? <RotateCw className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            {result || errorMessage ? 'Volver a preparar' : 'Preparar exportación completa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
