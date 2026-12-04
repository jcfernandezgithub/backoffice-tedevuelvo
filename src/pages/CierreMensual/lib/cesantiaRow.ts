import { RefundRequest } from '@/types/refund'
import { computeCesantiaTdvDetail } from '@/lib/insuranceBreakdownUtils'
import { getInstitutionDisplayName } from '@/lib/institutionHomologation'

// Constantes del formato de altas Cesantía (Southbridge)
export const CESANTIA_POLIZA_MAESTRA = '20123902'
export const CESANTIA_PRODUCTO_SBINS = 'Desempleo'
export const CESANTIA_ESTADO = 'Vigente'
export const IVA_FACTOR = 1.19
export const COMISION_INTERMEDIACION = 0.1
export const COMISION_RECAUDACION = 0.2

export interface CesantiaRowForm {
  creditCode?: string
  direccion?: string
  comuna?: string
  region?: string
  valorCuota?: string
}

export interface CesantiaRowInput {
  refund: RefundRequest
  form: CesantiaRowForm
  folio: string
  ufDelDia: number
}

/**
 * Fila del archivo de altas de Cia Cesantía.
 * El orden de las claves define el orden de las columnas del Excel.
 * «Institución bancaria» y «Número de crédito» van después del mail del
 * asegurado y antes de su dirección (columnas N y O).
 */
export function buildCesantiaRow({ refund, form, folio, ufDelDia }: CesantiaRowInput) {
  const calculation = refund.calculationSnapshot || {}
  const rut = refund.rut || ''
  const rutParts = rut.split('-')
  const rutNumber = rutParts[0].replace(/\./g, '')
  const rutDV = rutParts[1] || ''

  const cuotaRestantes = calculation.remainingInstallments || 0

  const paymentScheduledEntry = refund.statusHistory?.find(
    entry => entry.to === 'payment_scheduled'
  )
  const vigenciaDesdeDate = paymentScheduledEntry
    ? new Date(paymentScheduledEntry.at)
    : new Date(refund.createdAt)
  const vigenciaDesdeDay = String(vigenciaDesdeDate.getDate()).padStart(2, '0')
  const vigenciaDesdeMonth = String(vigenciaDesdeDate.getMonth() + 1).padStart(2, '0')
  const vigenciaDesdeYear = vigenciaDesdeDate.getFullYear()
  const vigenciaDesde = `${vigenciaDesdeDay}-${vigenciaDesdeMonth}-${vigenciaDesdeYear}`

  const vigenciaHastaDate = new Date(vigenciaDesdeDate)
  vigenciaHastaDate.setMonth(vigenciaHastaDate.getMonth() + cuotaRestantes)
  const vigenciaHastaDay = String(vigenciaHastaDate.getDate()).padStart(2, '0')
  const vigenciaHastaMonth = String(vigenciaHastaDate.getMonth() + 1).padStart(2, '0')
  const vigenciaHastaYear = vigenciaHastaDate.getFullYear()
  const vigenciaHasta = `${vigenciaHastaDay}-${vigenciaHastaMonth}-${vigenciaHastaYear}`

  let fechaNacimiento = 'N/A'
  if (calculation.birthDate) {
    try {
      const birthDate = new Date(calculation.birthDate)
      if (!isNaN(birthDate.getTime())) {
        const day = String(birthDate.getDate()).padStart(2, '0')
        const month = String(birthDate.getMonth() + 1).padStart(2, '0')
        const year = birthDate.getFullYear()
        fechaNacimiento = `${day}-${month}-${year}`
      } else {
        fechaNacimiento = calculation.birthDate
      }
    } catch {
      fechaNacimiento = calculation.birthDate || 'N/A'
    }
  }

  const saldoInsoluto = calculation.averageInsuredBalance || calculation.remainingBalance || 0

  const detail = computeCesantiaTdvDetail(calculation)
  const primaBruta = detail?.primaBruta || 0
  const primaNeta = primaBruta / IVA_FACTOR
  const primaNetaUF = ufDelDia > 0 ? primaNeta / ufDelDia : 0
  const round2 = (n: number) => Math.round(n * 100) / 100

  return {
    ID: refund.publicId,
    'Producto_SBINS*': CESANTIA_PRODUCTO_SBINS,
    'Fecha_Inicio_Vigencia*': vigenciaDesde,
    'Fecha_Termino_Vigencia*': vigenciaHasta,
    Estado: CESANTIA_ESTADO,
    'Poliza*': CESANTIA_POLIZA_MAESTRA,
    'Certificado*': folio,
    'Nombre_Asegurado*': refund.fullName,
    'Rut_Asegurado*': rutNumber,
    'DV_Asegurado*': rutDV,
    'Fecha de nacimiento': fechaNacimiento,
    'Telefono_Asegurado*': refund.phone || '',
    'Mail_Asegurado*': refund.email || '',
    'Institución bancaria': getInstitutionDisplayName(refund.institutionId),
    'Número de crédito': form.creditCode || '',
    'Dirección_Asegurado*': form.direccion || '',
    'Comuna_Asegurado*': form.comuna || '',
    'Región_Asegurado*': form.region || '',
    'SALDO INSOLUTO*': detail?.saldoInsoluto || saldoInsoluto,
    'PLAZO*': detail?.remainingInstallments || cuotaRestantes,
    'Valor Cuota*': form.valorCuota
      ? Number(String(form.valorCuota).replace(/\./g, '').replace(',', '.'))
      : '',
    'Tasa* credito': '',
    'Prima bruta CLP*': primaBruta,
    'Prima neta CLP*': Math.round(primaNeta),
    'Prima Neta UF (Uf del día de venta)': round2(primaNetaUF),
    'Comisión neta Intermediacion (UF)': round2(primaNetaUF * COMISION_INTERMEDIACION),
    'Comisión neta recaudación (UF)': round2(primaNetaUF * COMISION_RECAUDACION),
    Tasa: detail ? `${(detail.tasaMensual * 100).toFixed(3)}%` : '',
  }
}
