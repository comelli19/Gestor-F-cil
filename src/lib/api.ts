const LEGACY_TOKEN_STORAGE_KEY = 'gestor_facil_token';

/** Remove tokens legados que possam ter ficado salvos em Web Storage em versões anteriores. */
export function clearLegacyStoredToken(): void {
  try {
    localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage failures
  }
  try {
    sessionStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage failures
  }
}

const ADMIN_PREVIEW_KEY = 'gestor_facil_admin_company_id';
let memoryAdminCompanyId: string | null = null;

export function getAdminPreviewCompanyId(): string | null {
  if (memoryAdminCompanyId) return memoryAdminCompanyId;
  try {
    const ss = sessionStorage.getItem(ADMIN_PREVIEW_KEY);
    if (ss) {
      memoryAdminCompanyId = ss;
      return ss;
    }
  } catch {
    // ignore storage failures
  }
  return null;
}

export function setAdminPreviewCompanyId(companyId: string | null): void {
  memoryAdminCompanyId = companyId;
  try {
    if (companyId) {
      sessionStorage.setItem(ADMIN_PREVIEW_KEY, companyId);
    } else {
      sessionStorage.removeItem(ADMIN_PREVIEW_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    adminCompanyId?: string | null;
  } = {}
): Promise<T> {
  const adminCompanyId =
    options.adminCompanyId !== undefined ? options.adminCompanyId : getAdminPreviewCompanyId();
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (adminCompanyId) {
    headers['X-Admin-Company-Id'] = adminCompanyId;
  }

  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'same-origin',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.error || `Erro HTTP ${res.status}`);
  }
  return data as T;
}
