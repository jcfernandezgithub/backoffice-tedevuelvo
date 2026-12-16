import { expect, test } from 'bun:test'
import { showCallCenterDocumentButtons } from '../src/lib/callCenterDocumentButtons'
import type { Usuario } from '../src/types/domain'

const user: Usuario = { id: 'cc-1', nombre: 'Operadora', email: 'operadora@example.cl', rol: 'CALLCENTER', activo: true }

test('CALLCENTER ve certificados y Carta de Corte sin depender del correo especial', () => {
  expect(showCallCenterDocumentButtons(user)).toBe(true)
})

test('ADMIN ve certificados y Carta de Corte en la vista Call Center', () => {
  expect(showCallCenterDocumentButtons({ ...user, rol: 'ADMIN' })).toBe(true)
})

for (const rol of ['OPERACIONES', 'ALIANZAS', 'READONLY'] as const) {
  test(`${rol} conserva ocultos los botones adicionales de la vista Call Center`, () => {
    expect(showCallCenterDocumentButtons({ ...user, rol })).toBe(false)
  })
}

test('no habilita botones sin sesión', () => {
  expect(showCallCenterDocumentButtons(null)).toBe(false)
})