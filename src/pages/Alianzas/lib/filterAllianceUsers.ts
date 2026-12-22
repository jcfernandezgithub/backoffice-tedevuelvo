import type {
  AllianceUser,
  AllianceUserListParams,
  AllianceUserListResponse,
} from '../types/allianceUserTypes';

function normalizeText(value: string | undefined | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function toLocalDateKey(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function hasActiveAllianceUserFilters(params: AllianceUserListParams): boolean {
  return Boolean(
    params.search?.trim() ||
      params.role?.length ||
      params.state?.length ||
      params.createdFrom ||
      params.createdTo ||
      params.lastLoginFrom ||
      params.lastLoginTo
  );
}

export function filterAndPaginateAllianceUsers(
  allUsers: AllianceUser[],
  params: AllianceUserListParams = {}
): AllianceUserListResponse {
  const tokens = normalizeText(params.search)
    .split(/\s+/)
    .filter(Boolean);

  let result = allUsers.filter((user) => {
    if (tokens.length > 0) {
      const haystack = normalizeText(
        `${user.name || ''} ${user.email || ''} ${user.rut || ''}`
      );
      const compactRut = normalizeText(user.rut).replace(/[.\-\s]/g, '');
      const matchesAll = tokens.every((token) => {
        if (haystack.includes(token)) return true;
        const compactToken = token.replace(/[.\-\s]/g, '');
        return compactToken.length > 0 && compactRut.includes(compactToken);
      });
      if (!matchesAll) return false;
    }

    if (params.role && params.role.length > 0 && !params.role.includes(user.role)) {
      return false;
    }

    if (params.state && params.state.length > 0 && !params.state.includes(user.state)) {
      return false;
    }

    if (params.createdFrom || params.createdTo) {
      const createdKey = toLocalDateKey(user.createdAt);
      if (!createdKey) return false;
      if (params.createdFrom && createdKey < params.createdFrom) return false;
      if (params.createdTo && createdKey > params.createdTo) return false;
    }

    if (params.lastLoginFrom || params.lastLoginTo) {
      const loginKey = toLocalDateKey(user.lastPortalLoginAt);
      if (!loginKey) return false;
      if (params.lastLoginFrom && loginKey < params.lastLoginFrom) return false;
      if (params.lastLoginTo && loginKey > params.lastLoginTo) return false;
    }

    return true;
  });

  if (params.sortBy) {
    const dir = params.sortDir === 'desc' ? -1 : 1;
    const field = params.sortBy;
    result = [...result].sort((a, b) => {
      if (field === 'createdAt' || field === 'lastPortalLoginAt') {
        const ta = a[field] ? new Date(a[field]!).getTime() : 0;
        const tb = b[field] ? new Date(b[field]!).getTime() : 0;
        return (ta - tb) * dir;
      }
      const sa = String(a[field] || '');
      const sb = String(b[field] || '');
      return sa.localeCompare(sb, 'es', { sensitivity: 'base' }) * dir;
    });
  }

  const pageSize = params.pageSize && params.pageSize > 0 ? params.pageSize : 10;
  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const requestedPage = params.page && params.page > 0 ? params.page : 1;
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;

  return {
    users: result.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}