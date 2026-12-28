import { describe, expect, test } from 'bun:test';
import {
  filterAndPaginateAllianceUsers,
  hasActiveAllianceUserFilters,
} from '../src/pages/Alianzas/lib/filterAllianceUsers';
import type { AllianceUser } from '../src/pages/Alianzas/types/allianceUserTypes';

const users: AllianceUser[] = [
  {
    id: '1',
    alianzaId: 'a1',
    name: 'Arturo Pérez',
    rut: '12.345.678-9',
    email: 'arturo.perez@primeseguros.cl',
    role: 'ALIANZA_OPERADOR',
    state: 'ACTIVE',
    lastPortalLoginAt: '2026-12-10T15:00:00.000Z',
    createdAt: '2025-12-10T18:13:21.439Z',
    updatedAt: '2025-12-10T19:18:33.824Z',
  },
  {
    id: '2',
    alianzaId: 'a1',
    name: 'Maria Olga Muñoz',
    rut: '9.876.543-K',
    email: 'mmunoz@gestorestdv.cl',
    role: 'ALIANZA_OPERADOR',
    state: 'ACTIVE',
    lastPortalLoginAt: '2026-12-07T17:10:07.227Z',
    createdAt: '2026-04-16T12:55:03.445Z',
    updatedAt: '2026-12-07T17:10:07.404Z',
  },
  {
    id: '3',
    alianzaId: 'a1',
    name: 'Dalia Olaya Mardones Mosqueira',
    rut: '',
    email: 'dalia.mardones@tedevuelvo.cl',
    role: 'ALIANZA_ADMIN',
    state: 'ACTIVE',
    lastPortalLoginAt: '2026-12-15T20:09:54.595Z',
    createdAt: '2025-12-04T12:55:27.184Z',
    updatedAt: '2026-12-15T20:09:54.771Z',
  },
  {
    id: '4',
    alianzaId: 'a1',
    name: 'Pamela Guzman Medel',
    rut: '',
    email: 'pguzman@recoline.cl',
    role: 'ALIANZA_OPERADOR',
    state: 'BLOCKED',
    createdAt: '2026-04-06T19:56:10.504Z',
    updatedAt: '2026-12-22T18:51:02.640Z',
  },
];

describe('filterAndPaginateAllianceUsers', () => {
  test('matches name ignoring accents, case and middle words', () => {
    const perez = filterAndPaginateAllianceUsers(users, { search: 'perez' });
    expect(perez.users.map((u) => u.id)).toEqual(['1']);
    expect(perez.total).toBe(1);

    const mariaMunoz = filterAndPaginateAllianceUsers(users, { search: '  MARIA  munoz ' });
    expect(mariaMunoz.users.map((u) => u.id)).toEqual(['2']);
  });

  test('matches email and rut with or without dots/dashes', () => {
    const byEmail = filterAndPaginateAllianceUsers(users, { search: 'recoline.cl' });
    expect(byEmail.users.map((u) => u.id)).toEqual(['4']);

    const byRut = filterAndPaginateAllianceUsers(users, { search: '123456789' });
    expect(byRut.users.map((u) => u.id)).toEqual(['1']);
  });

  test('combines search with role, state and date filters', () => {
    const activeAdmins = filterAndPaginateAllianceUsers(users, {
      role: ['ALIANZA_ADMIN'],
      state: ['ACTIVE'],
    });
    expect(activeAdmins.users.map((u) => u.id)).toEqual(['3']);

    const blockedOnly = filterAndPaginateAllianceUsers(users, {
      state: ['BLOCKED'],
    });
    expect(blockedOnly.users.map((u) => u.id)).toEqual(['4']);

    const recentLogin = filterAndPaginateAllianceUsers(users, {
      lastLoginFrom: '2026-12-11',
    });
    expect(recentLogin.users.map((u) => u.id)).toEqual(['3']);
  });

  test('paginates filtered results accurately and clamps out-of-range page', () => {
    const page1 = filterAndPaginateAllianceUsers(users, { page: 1, pageSize: 2 });
    expect(page1.users.map((u) => u.id)).toEqual(['1', '2']);
    expect(page1.total).toBe(4);
    expect(page1.totalPages).toBe(2);

    const page2 = filterAndPaginateAllianceUsers(users, { page: 2, pageSize: 2 });
    expect(page2.users.map((u) => u.id)).toEqual(['3', '4']);

    const clamped = filterAndPaginateAllianceUsers(users, { page: 9, pageSize: 2 });
    expect(clamped.page).toBe(2);
    expect(clamped.users.map((u) => u.id)).toEqual(['3', '4']);
  });

  test('sorts by name and detects active filters including search', () => {
    const sorted = filterAndPaginateAllianceUsers(users, {
      sortBy: 'name',
      sortDir: 'asc',
    });
    expect(sorted.users.map((u) => u.id)).toEqual(['1', '3', '2', '4']);

    expect(hasActiveAllianceUserFilters({})).toBe(false);
    expect(hasActiveAllianceUserFilters({ search: '   ' })).toBe(false);
    expect(hasActiveAllianceUserFilters({ search: 'dalia' })).toBe(true);
  });
});