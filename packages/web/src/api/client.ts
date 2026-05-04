export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOpts {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
  raw?: boolean;
}

export async function apiFetch(path: string, opts: RequestOpts = {}): Promise<unknown> {
  const url = new URL(path, window.location.origin);
  if (opts.query) for (const [k, v] of Object.entries(opts.query)) {
    if (v !== undefined) url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    method: opts.method ?? 'GET',
    credentials: 'include',
    headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  });
  if (res.status === 401) {
    window.dispatchEvent(new Event('app:unauthorized'));
    throw new ApiError(401, 'UNAUTHORIZED', 'Unauthorized');
  }
  if (opts.raw) return res;
  if (res.status === 204) return null;
  const ct = res.headers.get('content-type') ?? '';
  const body = ct.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    if (typeof body === 'object' && body && 'error' in body) {
      const e = (body as { error: { code: string; message: string; details?: unknown } }).error;
      throw new ApiError(res.status, e.code, e.message, e.details);
    }
    throw new ApiError(res.status, 'INTERNAL', String(body));
  }
  return body;
}
