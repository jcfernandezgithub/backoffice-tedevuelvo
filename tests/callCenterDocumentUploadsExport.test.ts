import { describe, it, expect } from 'vitest'
import { fetchAllDocumentUploads } from '@/lib/callCenterDocumentUploadsExport'

const make = (n: number) => ({ publicId: `P${n}` }) as any
describe('fetchAllDocumentUploads', () => {
  it('reads every page with the applied filters, not only the visible one', async () => {
    const calls: any[] = []
    const all = Array.from({ length: 250 }, (_, i) => make(i))
    const items = await fetchAllDocumentUploads({ preset: 'current_week', q: 'ana', page: 3, limit: 20 }, async f => {
      calls.push(f)
      return { items: all.slice((f.page - 1) * 100, f.page * 100), pagination: { page: f.page, limit: 100, total: 250 }, meta: {} as any }
    })
    expect(items).toHaveLength(250)
    expect(calls.map(c => c.page)).toEqual([1, 2, 3])
    expect(calls.every(c => c.q === 'ana' && c.limit === 100)).toBe(true)
  })
})
