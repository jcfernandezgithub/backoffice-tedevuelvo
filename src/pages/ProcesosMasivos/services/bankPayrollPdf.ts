import { parseBankPayroll, type BankPayroll, type PdfTextItem } from './bankPayrollRules'

/** Lee el PDF de la nómina en el navegador y devuelve sus registros. */
export async function readBankPayrollPdf(file: File): Promise<BankPayroll> {
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
  const pages: PdfTextItem[][] = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const content = await page.getTextContent()
    pages.push(
      content.items
        .filter((it): it is typeof it & { str: string; transform: number[] } => 'str' in it)
        .map(it => ({ x: it.transform[4], y: it.transform[5], str: it.str })),
    )
  }
  return parseBankPayroll(pages)
}
