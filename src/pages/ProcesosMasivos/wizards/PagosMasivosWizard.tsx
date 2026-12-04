import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Upload, FileSpreadsheet, XCircle, Loader2, RefreshCw, ExternalLink,
  Play, CheckCircle2, AlertTriangle, Wallet, Search, Landmark, ShieldCheck, FileText,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import {
  parseCargaTdvCsv, resolveRow, markRowAsPaid, buildPagosSummaryCsv, MASSIVE_PAID_NOTE, isPayable,
  type CargaTdvRow, type ResolvedRow, type PaidResult,
} from '../services/pagosBatchService'
import { matchAgainstPayroll, type BankPayroll, type BankPayrollRecord, type BankCheck } from '../services/bankPayrollRules'
import { readBankPayrollPdf } from '../services/bankPayrollPdf'
import { formatDuration, downloadBlob, StepDot, KpiCard, type ResultStatus } from '../components/wizardUi'

type Phase = 'upload' | 'validating' | 'review' | 'processing' | 'results'
type ResultFilter = 'all' | ResultStatus

const clp = (n: number) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n || 0)

function rowStatusBadge(row: ResolvedRow) {
  if (row.rowStatus === 'ready') {
    return (
      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
        <CheckCircle2 className="h-3 w-3 mr-1" /> Pago programado
      </Badge>
    )
  }
  if (row.rowStatus === 'wrong_status') {
    return (
      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
        <AlertTriangle className="h-3 w-3 mr-1" /> No elegible
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
      <XCircle className="h-3 w-3 mr-1" /> {row.rowStatus === 'not_found' ? 'No encontrada' : 'Inválida'}
    </Badge>
  )
}

function bankBadge(check?: BankCheck) {
  if (!check) return <span className="text-xs text-muted-foreground">Sin validar</span>
  if (check.status === 'paid') {
    return (
      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
        <ShieldCheck className="h-3 w-3 mr-1" /> {check.label}
      </Badge>
    )
  }
  if (check.status === 'rejected') {
    return (
      <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
        <XCircle className="h-3 w-3 mr-1" /> {check.label}
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
      <AlertTriangle className="h-3 w-3 mr-1" /> {check.label}
    </Badge>
  )
}

function resultBadge(s: ResultStatus) {
  if (s === 'success') {
    return (
      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
        <CheckCircle2 className="h-3 w-3 mr-1" /> Pagada
      </Badge>
    )
  }
  if (s === 'skipped') {
    return (
      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
        <AlertTriangle className="h-3 w-3 mr-1" /> Omitida
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
      <XCircle className="h-3 w-3 mr-1" /> Error
    </Badge>
  )
}

export default function PagosMasivosWizard({ onRequestBankData }: { onRequestBankData?: (rows: ResolvedRow[]) => void } = {}) {
  const [phase, setPhase] = useState<Phase>('upload')
  const [fileName, setFileName] = useState('')
  const [parseError, setParseError] = useState('')
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [payrollFile, setPayrollFile] = useState<File | null>(null)
  const [payroll, setPayroll] = useState<BankPayroll | null>(null)
  const [payrollError, setPayrollError] = useState('')
  const [readingPayroll, setReadingPayroll] = useState(false)
  // La validación contra la nómina del banco viene activada por defecto.
  const [validateWithPayroll, setValidateWithPayroll] = useState(true)
  const [skipConfirmOpen, setSkipConfirmOpen] = useState(false)
  const [unmatched, setUnmatched] = useState<BankPayrollRecord[]>([])
  const [bankFilter, setBankFilter] = useState<'all' | 'blocked'>('all')

  const [validateIndex, setValidateIndex] = useState(0)
  const [validateTotal, setValidateTotal] = useState(0)
  const [rows, setRows] = useState<ResolvedRow[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const [progressIndex, setProgressIndex] = useState(0)
  const [results, setResults] = useState<PaidResult[]>([])
  const [filter, setFilter] = useState<ResultFilter>('all')
  const [startedAt, setStartedAt] = useState(0)
  const [finishedAt, setFinishedAt] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const payrollInputRef = useRef<HTMLInputElement>(null)

  // Se fija al validar: si hubo nómina, solo las filas confirmadas por el banco son elegibles.
  const [usedPayroll, setUsedPayroll] = useState(false)
  const readyRows = useMemo(() => rows.filter(r => isPayable(r, usedPayroll)), [rows, usedPayroll])
  const bankBlocked = useMemo(
    () => (usedPayroll ? rows.filter(r => r.bankCheck && r.bankCheck.status !== 'paid') : []),
    [rows, usedPayroll],
  )
  const bankRejected = useMemo(() => bankBlocked.filter(r => r.bankCheck?.status === 'rejected'), [bankBlocked])
  const problemCount = rows.filter(r => r.rowStatus === 'not_found' || r.rowStatus === 'invalid').length + bankRejected.length
  const requestableRejected = bankRejected.filter(r => r.refund && r.rowStatus === 'ready')
  const visibleRows = bankFilter === 'blocked' ? bankBlocked : rows
  const selectedRows = useMemo(
    () => readyRows.filter(r => selected.has(r.lineNumber)),
    [readyRows, selected],
  )
  const selectedTotal = useMemo(
    () => selectedRows.reduce((acc, r) => acc + (r.monto || 0), 0),
    [selectedRows],
  )

  const totals = useMemo(() => ({
    success: results.filter(r => r.status === 'success').length,
    skipped: results.filter(r => r.status === 'skipped').length,
    error: results.filter(r => r.status === 'error').length,
    total: results.length,
  }), [results])

  const filteredResults = useMemo(
    () => (filter === 'all' ? results : results.filter(r => r.status === filter)),
    [results, filter],
  )

  const handlePayrollSelected = async (file: File) => {
    setPayrollFile(file); setPayroll(null); setPayrollError('')
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
    if (!isPdf) { setPayrollError('La nómina del banco debe ser un archivo PDF.'); return }
    setReadingPayroll(true)
    try {
      const parsed = await readBankPayrollPdf(file)
      if (parsed.records.length === 0) {
        setPayrollError('No encontramos pagos en este PDF. Verifica que sea el detalle de la nómina descargado desde el banco.')
      } else {
        setPayroll(parsed)
      }
    } catch {
      setPayrollError('No se pudo leer el PDF. Verifica que no esté protegido ni dañado.')
    } finally {
      setReadingPayroll(false)
    }
  }

  const payrollLabel = payroll
    ? [payroll.nombreNomina, payroll.fechaPago && `pagada el ${payroll.fechaPago}`].filter(Boolean).join(', ')
    : ''
  const canContinue = !!csvFile && !readingPayroll && (!validateWithPayroll || !!payroll)

  const handleContinue = () => {
    if (!csvFile) return
    if (!validateWithPayroll) { setSkipConfirmOpen(true); return }
    handleFileSelected(csvFile)
  }

  const handleFileSelected = async (file: File) => {
    setFileName(file.name)
    setParseError('')
    const text = await file.text()
    const { rows: parsed, error } = parseCargaTdvCsv(text)
    if (error) { setParseError(error); setRows([]); setPhase('upload'); return }
    if (parsed.length === 0) {
      setParseError('El archivo no contiene filas de datos.'); setRows([]); setPhase('upload'); return
    }
    if (parsed.length > 200) {
      setParseError(`El archivo contiene ${parsed.length} filas. El máximo permitido es 200.`)
      setRows([]); setPhase('upload'); return
    }
    await validateRows(parsed)
  }

  const validateRows = async (parsed: CargaTdvRow[]) => {
    setPhase('validating')
    setValidateTotal(parsed.length)
    setValidateIndex(0)
    const resolved: ResolvedRow[] = []
    for (let i = 0; i < parsed.length; i++) {
      setValidateIndex(i)
      resolved.push(await resolveRow(parsed[i]))
      setRows([...resolved])
    }
    const withPayroll = validateWithPayroll && !!payroll
    if (withPayroll) {
      const { checks, unmatched: rest } = matchAgainstPayroll(resolved, payroll!)
      resolved.forEach(r => { r.bankCheck = checks.get(r.lineNumber) })
      setUnmatched(rest)
    } else {
      setUnmatched([])
    }
    setUsedPayroll(withPayroll)
    setRows([...resolved])
    setValidateIndex(parsed.length)
    setSelected(new Set(resolved.filter(r => isPayable(r, withPayroll)).map(r => r.lineNumber)))
    setPhase('review')
  }

  const toggleRow = (lineNumber: number) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(lineNumber)) next.delete(lineNumber)
      else next.add(lineNumber)
      return next
    })
  }

  const toggleAll = () => {
    setSelected(prev =>
      prev.size === readyRows.length ? new Set() : new Set(readyRows.map(r => r.lineNumber)),
    )
  }

  const startProcessing = async () => {
    setConfirmOpen(false)
    setPhase('processing'); setResults([]); setProgressIndex(0); setStartedAt(Date.now())
    const accumulated: PaidResult[] = []
    for (let i = 0; i < selectedRows.length; i++) {
      setProgressIndex(i)
      accumulated.push(await markRowAsPaid(selectedRows[i], usedPayroll ? payrollLabel : undefined))
      setResults([...accumulated])
    }
    setProgressIndex(selectedRows.length); setFinishedAt(Date.now()); setPhase('results')
    toast({
      title: 'Proceso finalizado',
      description: `${accumulated.filter(r => r.status === 'success').length} de ${accumulated.length} solicitudes pasaron a Pagada.`,
    })
  }

  const handleDownloadSummary = () => {
    downloadBlob(
      new Blob([buildPagosSummaryCsv(results)], { type: 'text/csv;charset=utf-8' }),
      'resumen_pagos_masivos.csv',
    )
  }

  const resetAll = () => {
    setPhase('upload'); setFileName(''); setParseError(''); setRows([]); setSelected(new Set())
    setResults([]); setProgressIndex(0); setStartedAt(0); setFinishedAt(0); setFilter('all')
    setValidateIndex(0); setValidateTotal(0)
    setCsvFile(null); setPayrollFile(null); setPayroll(null); setPayrollError('')
    setUnmatched([]); setUsedPayroll(false); setBankFilter('all'); setValidateWithPayroll(true)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (payrollInputRef.current) payrollInputRef.current.value = ''
  }

  const validatePct = validateTotal === 0 ? 0 : Math.round((validateIndex / validateTotal) * 100)
  const progressPct = selectedRows.length === 0 ? 0 : Math.round((progressIndex / selectedRows.length) * 100)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          Cambio masivo a Pagada (archivo carga_tdv)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <StepDot active={phase === 'upload'} done={phase !== 'upload'} label="1. Cargar archivos" />
          <span className="flex-1 h-px bg-border" />
          <StepDot active={phase === 'validating' || phase === 'review'} done={phase === 'processing' || phase === 'results'} label="2. Selección" />
          <span className="flex-1 h-px bg-border" />
          <StepDot active={phase === 'processing'} done={phase === 'results'} label="3. Procesamiento" />
          <span className="flex-1 h-px bg-border" />
          <StepDot active={phase === 'results'} done={false} label="4. Resultado" />
        </div>

        {phase === 'upload' && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className={`rounded-lg border-2 border-dashed p-6 text-center ${csvFile ? 'border-primary/50 bg-primary/5' : 'border-border bg-muted/30'}`}>
                <FileSpreadsheet className="h-9 w-9 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium">1. Archivo <code className="font-mono">carga_tdv_*.csv</code></p>
                <p className="text-xs text-muted-foreground mt-1">El CSV que se genera junto a la nómina de devoluciones. Máximo 200 solicitudes.</p>
                {csvFile && <p className="text-xs font-medium mt-3 truncate" title={csvFile.name}><CheckCircle2 className="h-3.5 w-3.5 inline mr-1 text-primary" />{csvFile.name}</p>}
                <Button className="mt-4" variant={csvFile ? 'outline' : 'default'} onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" /> {csvFile ? 'Cambiar CSV' : 'Seleccionar CSV'}
                </Button>
                <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden" aria-label="Archivo carga_tdv"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCsvFile(f); setParseError('') } }} />
              </div>

              <div className={`rounded-lg border-2 border-dashed p-6 text-center ${!validateWithPayroll ? 'border-border bg-muted/20 opacity-60' : payroll ? 'border-primary/50 bg-primary/5' : 'border-border bg-muted/30'}`}>
                <Landmark className="h-9 w-9 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium">2. Nómina del banco (PDF)</p>
                <p className="text-xs text-muted-foreground mt-1">El detalle de la nómina descargado desde el banco. Solo se pagan las filas con referencia «Pagado».</p>
                {readingPayroll && <p className="text-xs mt-3"><Loader2 className="h-3.5 w-3.5 inline mr-1 animate-spin" />Leyendo nómina…</p>}
                {payroll && !readingPayroll && (
                  <div className="text-xs mt-3 space-y-0.5">
                    <p className="font-medium truncate" title={payrollFile?.name}><CheckCircle2 className="h-3.5 w-3.5 inline mr-1 text-primary" />{payrollFile?.name}</p>
                    <p className="text-muted-foreground">{payroll.records.length} pagos · {payroll.records.filter(r => r.referencia.trim().toLowerCase() !== 'pagado').length} no exitosos</p>
                  </div>
                )}
                <Button className="mt-4" variant={payroll ? 'outline' : 'default'} disabled={!validateWithPayroll || readingPayroll}
                  onClick={() => payrollInputRef.current?.click()}>
                  <FileText className="h-4 w-4 mr-2" /> {payroll ? 'Cambiar nómina' : 'Seleccionar PDF'}
                </Button>
                <input ref={payrollInputRef} type="file" accept=".pdf,application/pdf" className="hidden" aria-label="Nómina del banco"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePayrollSelected(f) }} />
              </div>
            </div>

            {payrollError && validateWithPayroll && (
              <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive flex items-start gap-2">
                <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">No se pudo usar la nómina</p>
                  <p className="text-xs mt-1">{payrollError}</p>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border p-3">
              <div className="flex items-start gap-3">
                <Switch id="validate-payroll" checked={validateWithPayroll} onCheckedChange={setValidateWithPayroll} />
                <div>
                  <Label htmlFor="validate-payroll" className="text-sm">Validar contra nómina del banco</Label>
                  <p className="text-xs text-muted-foreground">
                    {validateWithPayroll
                      ? 'Recomendado: evita marcar como Pagada una transferencia que el banco rechazó.'
                      : 'Se procesará como antes, sin confirmar los pagos con el banco.'}
                  </p>
                </div>
              </div>
              <Button disabled={!canContinue} onClick={handleContinue}>
                <Search className="h-4 w-4 mr-2" /> Validar solicitudes
              </Button>
            </div>

            {parseError && (
              <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive flex items-start gap-2">
                <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">No se pudo procesar el archivo</p>
                  <p className="text-xs mt-1">{parseError}</p>
                </div>
              </div>
            )}

            <div className="rounded-md bg-muted/40 p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Notas importantes</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>Solo se pueden pagar solicitudes que estén en estado <strong>Pago programado</strong>.</li>
                <li>Con la validación activa, cada fila se cruza con la nómina por <strong>RUT y monto</strong>; si el banco no informa «Pagado», no se puede marcar como Pagada.</li>
                <li>Cada cambio de estado queda registrado con el detalle «{MASSIVE_PAID_NOTE}».</li>
                <li>Puedes desmarcar las solicitudes que no quieras pagar antes de procesar.</li>
                <li>Las filas sin ID de solicitud no se pueden procesar: vuelve a generar la nómina desde «Agregar desde solicitudes».</li>
              </ul>
            </div>
          </div>
        )}

        {phase === 'validating' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Search className="h-4 w-4 animate-pulse text-primary" />
                <span className="font-medium">Validando solicitudes…</span>
              </div>
              <div className="text-sm text-muted-foreground">{validateIndex} de {validateTotal}</div>
            </div>
            <Progress value={validatePct} />
            <p className="text-xs text-muted-foreground">
              Estamos consultando el estado actual de cada solicitud del archivo.
            </p>
          </div>
        )}

        {phase === 'review' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-sm">
                <FileSpreadsheet className="h-4 w-4 text-primary" />
                <span className="font-medium">{fileName}</span>
                <Badge variant="secondary">{rows.length} {rows.length === 1 ? 'fila' : 'filas'}</Badge>
                <Badge variant="outline">{readyRows.length} elegibles</Badge>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={resetAll}>Cambiar archivo</Button>
                <Button size="sm" disabled={selectedRows.length === 0} onClick={() => setConfirmOpen(true)}>
                  <Play className="h-4 w-4 mr-2" />
                  Marcar como Pagadas ({selectedRows.length})
                </Button>
              </div>
            </div>

            {usedPayroll && payroll ? (
              <div className="rounded-md border bg-muted/30 p-3 text-xs flex flex-wrap gap-x-6 gap-y-1">
                <span className="flex items-center gap-1 font-medium text-foreground"><Landmark className="h-3.5 w-3.5" /> Nómina {payroll.nombreNomina || payrollFile?.name}</span>
                {payroll.fechaPago && <span>Fecha de pago: {payroll.fechaPago}</span>}
                {payroll.convenio && <span>Convenio: {payroll.convenio}</span>}
                <span>{payroll.records.length} pagos en la nómina</span>
              </div>
            ) : (
              <div className="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" /> Estás procesando sin validar contra la nómina del banco.
              </div>
            )}
            {usedPayroll && payroll && !/traspaso devoluciones/i.test(payroll.convenio) && payroll.convenio && (
              <div className="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" /> El convenio de esta nómina no es «Traspaso devoluciones». Verifica que sea el archivo correcto.
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <KpiCard label="Seleccionadas" value={selectedRows.length} total={rows.length} variant="success" />
              <KpiCard label="No elegibles" value={rows.filter(r => r.rowStatus === 'wrong_status').length} total={rows.length} variant="warning" />
              <KpiCard label="Con problema" value={problemCount} total={rows.length} variant="danger"
                onClick={requestableRejected.length > 0 && onRequestBankData ? () => onRequestBankData(requestableRejected) : undefined}
                actionLabel={requestableRejected.length > 0
                  ? `Pedir datos bancarios de nuevo (${requestableRejected.length} rechazada${requestableRejected.length === 1 ? '' : 's'})`
                  : undefined} />
              <KpiCard label="Monto a pagar" value={clp(selectedTotal)} variant="info" />
            </div>

            {usedPayroll && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Tabs value={bankFilter} onValueChange={(v) => setBankFilter(v as 'all' | 'blocked')}>
                  <TabsList>
                    <TabsTrigger value="all">Todas ({rows.length})</TabsTrigger>
                    <TabsTrigger value="blocked">Bloqueadas por el banco ({bankBlocked.length})</TabsTrigger>
                  </TabsList>
                </Tabs>
                <span className="text-xs text-muted-foreground">
                  {rows.filter(r => r.bankCheck?.status === 'paid').length} confirmadas por el banco
                </span>
              </div>
            )}

            <div className="rounded-md border max-h-[460px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-background z-10">
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox
                        checked={readyRows.length > 0 && selected.size === readyRows.length}
                        onCheckedChange={toggleAll}
                        disabled={readyRows.length === 0}
                        aria-label="Seleccionar todas"
                      />
                    </TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>RUT</TableHead>
                    <TableHead>Institución</TableHead>
                    <TableHead className="text-right">Monto devolución</TableHead>
                    <TableHead>Estado actual</TableHead>
                    {usedPayroll && <TableHead>Banco</TableHead>}
                    <TableHead>Detalle</TableHead>
                    <TableHead className="w-12 text-right">Ver</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleRows.map((r) => {
                    const eligible = isPayable(r, usedPayroll)
                    const isSelected = selected.has(r.lineNumber)
                    return (
                      <TableRow
                        key={r.lineNumber}
                        className={
                          !eligible
                            ? 'bg-muted/40 opacity-80'
                            : isSelected ? 'bg-primary/5 cursor-pointer' : 'cursor-pointer'
                        }
                        onClick={() => eligible && toggleRow(r.lineNumber)}
                      >
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={isSelected}
                            disabled={!eligible}
                            onCheckedChange={() => toggleRow(r.lineNumber)}
                            aria-label={`Seleccionar ${r.fullName}`}
                          />
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="font-medium">{r.fullName || r.refund?.fullName || '—'}</div>
                          {r.refundId && (
                            <div className="font-mono text-[10px] text-muted-foreground">ID {r.refundId.slice(-8)}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-xs font-mono">{r.rut || '—'}</TableCell>
                        <TableCell className="text-xs">{r.institucion || r.refund?.institutionId || '—'}</TableCell>
                        <TableCell className="text-xs text-right font-medium tabular-nums">{clp(r.monto)}</TableCell>
                        <TableCell>{rowStatusBadge(r)}</TableCell>
                        {usedPayroll && <TableCell>{bankBadge(r.bankCheck)}</TableCell>}
                        <TableCell className="text-xs text-muted-foreground max-w-[260px]">
                          {r.rowStatus === 'ready' && r.bankCheck && r.bankCheck.status !== 'paid' ? r.bankCheck.reason : r.reason}
                        </TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          {r.refund?.publicId && (
                            <Button asChild variant="ghost" size="sm">
                              <Link to={`/refunds/${r.refund.publicId}`} target="_blank">
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {usedPayroll && unmatched.length > 0 && (
              <details className="rounded-md border p-3 text-xs">
                <summary className="cursor-pointer font-medium">
                  {unmatched.length} pagos de la nómina no están en el archivo carga_tdv
                </summary>
                <p className="text-muted-foreground mt-2">Solo informativo: revisa si corresponden a transferencias sin solicitud asociada.</p>
                <ul className="mt-2 space-y-1 max-h-48 overflow-auto">
                  {unmatched.map(u => (
                    <li key={u.index} className="flex flex-wrap gap-x-3">
                      <span className="font-medium">{u.nombre}</span>
                      <span className="font-mono">{u.rut}</span>
                      <span className="tabular-nums">{clp(u.monto)}</span>
                      <span className="text-muted-foreground">{u.referencia}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}

        {phase === 'processing' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="font-medium">Actualizando estados…</span>
              </div>
              <div className="text-sm text-muted-foreground">{progressIndex} de {selectedRows.length}</div>
            </div>
            <Progress value={progressPct} />
            {results.length > 0 && (
              <div className="rounded-md border max-h-80 overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background">
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Resultado</TableHead>
                      <TableHead>Detalle</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.slice().reverse().slice(0, 10).map((r) => (
                      <TableRow key={r.lineNumber}>
                        <TableCell className="text-xs">{r.fullName || '—'}</TableCell>
                        <TableCell>{resultBadge(r.status)}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.reason}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        )}

        {phase === 'results' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <KpiCard label="Pagadas" value={totals.success} total={totals.total} variant="success" />
              <KpiCard label="Omitidas" value={totals.skipped} total={totals.total} variant="warning" />
              <KpiCard label="Con error" value={totals.error} total={totals.total} variant="danger" />
              <KpiCard label="Duración" value={formatDuration(Math.max(0, finishedAt - startedAt))} variant="info" />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleDownloadSummary} disabled={results.length === 0}>
                <FileSpreadsheet className="h-4 w-4 mr-2" /> Descargar resumen.csv
              </Button>
              <Button variant="ghost" onClick={resetAll}>
                <RefreshCw className="h-4 w-4 mr-2" /> Procesar otro archivo
              </Button>
            </div>

            <Tabs value={filter} onValueChange={(v) => setFilter(v as ResultFilter)}>
              <TabsList>
                <TabsTrigger value="all">Todas ({totals.total})</TabsTrigger>
                <TabsTrigger value="success">Pagadas ({totals.success})</TabsTrigger>
                <TabsTrigger value="error">Con error ({totals.error})</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="rounded-md border max-h-[500px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>RUT</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                    <TableHead>Resultado</TableHead>
                    <TableHead>Detalle</TableHead>
                    <TableHead className="w-12 text-right">Ver</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResults.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                        No hay resultados para este filtro.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredResults.map((r) => (
                      <TableRow key={r.lineNumber}>
                        <TableCell className="text-xs">{r.fullName || '—'}</TableCell>
                        <TableCell className="text-xs font-mono">{r.rut || '—'}</TableCell>
                        <TableCell className="text-xs text-right tabular-nums">{clp(r.monto)}</TableCell>
                        <TableCell>{resultBadge(r.status)}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[300px]">{r.reason}</TableCell>
                        <TableCell className="text-right">
                          {r.publicId && (
                            <Button asChild variant="ghost" size="sm">
                              <Link to={`/refunds/${r.publicId}`} target="_blank">
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar cambio masivo a Pagada</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>
                  Se cambiarán <strong>{selectedRows.length}</strong> solicitudes desde
                  {' '}<strong>Pago programado</strong> a <strong>Pagada</strong>.
                </p>
                <p>Monto total: <strong>{clp(selectedTotal)}</strong></p>
                <p>
                  {usedPayroll
                    ? <>Todas fueron confirmadas como «Pagado» en la nómina <strong>{payroll?.nombreNomina}</strong>.</>
                    : <strong>Sin validación contra la nómina del banco.</strong>}
                </p>
                <p className="text-xs text-muted-foreground">
                  El historial registrará el detalle «{MASSIVE_PAID_NOTE}». Esta acción no se puede deshacer masivamente.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={startProcessing}>Confirmar y procesar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={skipConfirmOpen} onOpenChange={setSkipConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Continuar sin la nómina del banco?</AlertDialogTitle>
            <AlertDialogDescription>
              No se confirmará con el banco si cada transferencia fue exitosa. Una solicitud con un pago rechazado podría quedar como Pagada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setSkipConfirmOpen(false); if (csvFile) handleFileSelected(csvFile) }}>
              Continuar sin validar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
