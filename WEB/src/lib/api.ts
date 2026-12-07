export const TOKEN_KEY = "tienda_token";
export const USER_KEY = "tienda_usuario";

const BASE =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://localhost:3000/api";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);

  const response = await fetch(`${BASE}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const code = payload?.error?.code ?? "UNKNOWN";
    const message =
      payload?.error?.message ?? "No se pudo completar la operación";

    if (response.status === 401 && token) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    throw new ApiError(response.status, code, message, payload?.error?.details);
  }

  return payload as T;
}

export async function api<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const payload = await request<{ data: T }>(path, options);
  return payload.data;
}
