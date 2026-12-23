import { describe, it, expect } from 'bun:test'
import { fetchAllDocumentUploads, documentUploadExportRows } from '../src/lib/callCenterDocumentUploadsExport'

const make = (n: number) => ({ publicId: `P${n}` }) as any
const all = Array.from({ length: 250 }, (_, i) => make(i))
const page = (f: any, total = 250, token: string | null = 'tok-1') => ({ items: all.slice((f.page - 1) * 100, f.page * 100), pagination: { page: f.page, limit: 100, total }, meta: { snapshotToken: token ?? undefined } as any })

describe('fetchAllDocumentUploads', () => {
  it('reads every page inside one snapshot, keeping the applied filters and order', async () => {
    const calls: any[] = []
    const items = await fetchAllDocumentUploads({ preset: 'current_week', q: 'ana', sort: 'priority_desc', priorityLevel: 'HIGH', page: 3, limit: 20 }, async f => { calls.push(f); return page(f) })
    expect(items).toHaveLength(250)
    expect(calls.map(c => c.page)).toEqual([1, 2, 3])
    expect(calls.map(c => c.snapshotToken)).toEqual(['create', 'tok-1', 'tok-1'])
    expect(calls.every(c => c.q === 'ana' && c.limit === 100 && c.sort === 'priority_desc' && c.priorityLevel === 'HIGH' && c.preset === 'current_week')).toBe(true)
  })
  it('never returns a partial export: a failed page, a missing token or a changed total rejects', async () => {
    const f = { preset: 'current_week' as const, page: 1, limit: 20 }
    await expect(fetchAllDocumentUploads(f, async q => { if (q.page === 2) throw new Error('INVALID_SNAPSHOT'); return page(q) })).rejects.toThrow('INVALID_SNAPSHOT')
    await expect(fetchAllDocumentUploads(f, async q => page(q, 250, null))).rejects.toThrow('instantánea')
    await expect(fetchAllDocumentUploads(f, async q => page(q, q.page === 3 ? 249 : 250))).rejects.toThrow('cambió')
    await expect(fetchAllDocumentUploads(f, async q => ({ ...page(q), items: q.page === 3 ? [] : page(q).items }))).rejects.toThrow('incompleta')
  })
  it('adds score, level label and global rank to the Excel rows', () => {
    const [row, empty] = documentUploadExportRows([{ publicId: 'A', priority: { score: 72, level: 'HIGH', rank: 3 } } as any, { publicId: 'B' } as any])
    expect(row['Puntaje comercial']).toBe(72)
    expect(row['Nivel de prioridad']).toBe('Alta')
    expect(row['Posición por prioridad']).toBe(3)
    expect(empty['Puntaje comercial']).toBe('')
  })
  it('rejects changed snapshot tokens and formula versions without returning accumulated rows', async () => {
    const f = { preset: 'current_week' as const, page: 1, limit: 20 }
    await expect(fetchAllDocumentUploads(f, async q => page(q, 250, q.page === 1 ? 'tok-1' : 'tok-2'))).rejects.toThrow('instantánea')
    await expect(fetchAllDocumentUploads(f, async q => ({ ...page(q), meta: { snapshotToken: 'tok-1', priority: { formulaVersion: q.page === 1 ? 'cc-priority-v1' : 'cc-priority-v2' } } as any }))).rejects.toThrow('versión')
  })
  it('a manual restart after INVALID_SNAPSHOT creates a new snapshot from page one', async () => {
    const f = { preset: 'current_week' as const, page: 3, limit: 20 }
    const calls: any[] = []
    await expect(fetchAllDocumentUploads(f, async q => { calls.push(q); if (q.page === 2) throw new Error('INVALID_SNAPSHOT'); return page(q) })).rejects.toThrow('INVALID_SNAPSHOT')
    expect(calls).toHaveLength(2)
    const restarted: any[] = []
    expect(await fetchAllDocumentUploads(f, async q => { restarted.push(q); return page(q, 250, 'v2-token') })).toHaveLength(250)
    expect(restarted.map(q => [q.page, q.snapshotToken])).toEqual([[1, 'create'], [2, 'v2-token'], [3, 'v2-token']])
  })
})
