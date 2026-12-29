import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { emptyInboxFilters, inboxLabel, institutionKey, institutionLabel, prioritySingular, type InboxFilters, type InboxSort, type TdvInboxEmail } from '@/lib/tdvInbox'

const ALL = '__all__'
const sorts: Record<InboxSort, string> = { oldest: 'Mayor antigüedad', newest: 'Más recientes', institution: 'Institución', priority: 'Prioridad' }

interface Props {
  emails: TdvInboxEmail[]; filters: InboxFilters; onChange: (filters: InboxFilters) => void
  sort: InboxSort; onSort: (sort: InboxSort) => void; shown: number
}

export function TdvInboxFilters({ emails, filters, onChange, sort, onSort, shown }: Props) {
  const [open, setOpen] = useState(false)
  const set = (patch: Partial<InboxFilters>) => onChange({ ...filters, ...patch })
  const options = useMemo(() => {
    const list = (keys: string[], label: (key: string) => string) =>
      [...new Set(keys)].map((value) => ({ value, label: label(value) })).sort((a, b) => a.label.localeCompare(b.label, 'es'))
    return {
      institution: list([...emails.map(institutionKey), ...(filters.institution ? [filters.institution] : [])], institutionLabel),
      classification: list([...emails.map((e) => e.clasificacion), ...(filters.classification ? [filters.classification] : [])], inboxLabel),
      priority: Object.entries(prioritySingular).map(([value, label]) => ({ value, label })),
    }
  }, [emails, filters.institution, filters.classification])
  const extra = [filters.institution, filters.classification, filters.priority, filters.review, filters.from || filters.to].filter(Boolean).length
  const dirty = extra > 0 || filters.search !== ''

  const select = (id: 'institution' | 'classification' | 'priority', label: string, all: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={`tdv-inbox-${id}`}>{label}</Label>
      <Select value={filters[id] || ALL} onValueChange={(v) => set({ [id]: v === ALL ? '' : v })}>
        <SelectTrigger id={`tdv-inbox-${id}`}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{all}</SelectItem>
          {options[id].map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  )

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={filters.search} onChange={(e) => set({ search: e.target.value })} className="pl-9"
            placeholder="Asunto, remitente, institución o N°" aria-label="Buscar correos" />
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="gap-2"><SlidersHorizontal className="h-4 w-4" />Filtros{extra > 0 && ` (${extra})`}</Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="grid gap-3 data-[state=closed]:hidden rounded-lg border bg-card p-4 sm:grid-cols-2">
        {select('institution', 'Institución', 'Todas las instituciones')}
        {select('classification', 'Clasificación', 'Todas las clasificaciones')}
        {select('priority', 'Prioridad', 'Todas las prioridades')}
        <div className="flex items-center gap-2 sm:pt-7">
          <Checkbox id="tdv-inbox-review" checked={filters.review} onCheckedChange={(v) => set({ review: v === true })} />
          <Label htmlFor="tdv-inbox-review">Solo revisión recomendada</Label>
        </div>
        <div className="space-y-1.5"><Label htmlFor="tdv-inbox-from">Recibido desde</Label><Input id="tdv-inbox-from" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} /></div>
        <div className="space-y-1.5"><Label htmlFor="tdv-inbox-to">Recibido hasta</Label><Input id="tdv-inbox-to" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} /></div>
      </CollapsibleContent>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span aria-live="polite">Mostrando {shown} de {emails.length} correos</span>
          {dirty && <Button variant="ghost" size="sm" className="gap-1" onClick={() => onChange(emptyInboxFilters)}><X className="h-3.5 w-3.5" />Limpiar filtros</Button>}
        </div>
        <Select value={sort} onValueChange={(v) => onSort(v as InboxSort)}>
          <SelectTrigger className="h-9 w-44" aria-label="Ordenar correos"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(sorts).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </Collapsible>
  )
}
