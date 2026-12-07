export interface Usuario {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  estado: string;
  rol: string;
}

export interface Categoria {
  id_categoria: number;
  nombre: string;
  total_productos?: number;
}

export interface Producto {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  categoria: {
    id_categoria: number;
    nombre: string;
  };
}

export interface CartItem {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  producto: {
    nombre: string;
    stock: number;
  };
}

export interface Cart {
  items: CartItem[];
  resumen: {
    cantidadItems: number;
    total: number;
  };
}

export interface LoginResponse {
  accessToken: string;
  usuario: Usuario;
}

export interface RegisterInput {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
}

const TOKEN_KEY = "tienda_token";
const USER_KEY = "tienda_usuario";

const BASE =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://localhost:3000/api";

interface RequestOptions {
  method?: string;
  body?: unknown;
}

export function saveSession(token: string, usuario: Usuario) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser(): Usuario | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as Usuario) : null;
  } catch {
    return null;
  }
}

export async function api<T>(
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
    if (response.status === 401 && token) {
      clearSession();
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    throw new Error(
      payload?.error?.message ?? "No se pudo completar la operación"
    );
  }

  return payload.data as T;
}

const formatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
});

export function money(value: number): string {
  return formatter.format(value);
}
