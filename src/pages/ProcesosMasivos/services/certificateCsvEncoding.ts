/** Decode bytes before parsing: File.text() silently replaces legacy Excel accents. */
export function decodeCertificateCsv(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let text: string
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    text = new TextDecoder('utf-16le', { fatal: true }).decode(bytes)
  } else if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    text = new TextDecoder('utf-16be', { fatal: true }).decode(bytes)
  } else {
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    } catch {
      // Excel's legacy CSV uses Windows-1252 (Latin-1 Spanish letters match).
      text = new TextDecoder('windows-1252', { fatal: true }).decode(bytes)
    }
  }
  if (text.includes('\uFFFD')) {
    throw new Error('El archivo contiene caracteres dañados. Vuelve a exportarlo desde la planilla original como CSV UTF-8 y cárgalo nuevamente.')
  }
  return text.normalize('NFC')
}