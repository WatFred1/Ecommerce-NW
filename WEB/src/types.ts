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
  descripcion: string | null;
  total_productos?: number;
}

export interface Producto {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  imagen_url: string | null;
  estado: string;
  categoria: {
    id_categoria: number;
    nombre: string;
  };
}

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CartItem {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  producto: {
    nombre: string;
    stock: number;
    imagen_url: string | null;
    categoria: string;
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
