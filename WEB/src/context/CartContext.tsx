import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "../lib/api";
import type { Cart } from "../types";
import { useAuth } from "./AuthContext";

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  count: number;
  total: number;
  refresh: () => Promise<void>;
  add: (productId: number, quantity?: number) => Promise<void>;
  update: (productId: number, quantity: number) => Promise<void>;
  remove: (productId: number) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!usuario) {
      setCart(null);
      return;
    }

    setLoading(true);
    try {
      setCart(await api<Cart>("/carrito"));
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [usuario]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const run = useCallback(async (action: () => Promise<Cart>) => {
    setLoading(true);
    try {
      setCart(await action());
    } finally {
      setLoading(false);
    }
  }, []);

  const add = useCallback(
    (productId: number, quantity = 1) =>
      run(() =>
        api<Cart>("/carrito/items", {
          method: "POST",
          body: { product_id: productId, quantity },
        })
      ),
    [run]
  );

  const update = useCallback(
    (productId: number, quantity: number) =>
      run(() =>
        api<Cart>(`/carrito/items/${productId}`, {
          method: "PATCH",
          body: { quantity },
        })
      ),
    [run]
  );

  const remove = useCallback(
    (productId: number) =>
      run(() =>
        api<Cart>(`/carrito/items/${productId}`, { method: "DELETE" })
      ),
    [run]
  );

  const clear = useCallback(
    () => run(() => api<Cart>("/carrito", { method: "DELETE" })),
    [run]
  );

  const value = useMemo(
    () => ({
      cart,
      loading,
      count: cart?.resumen.cantidadItems ?? 0,
      total: cart?.resumen.total ?? 0,
      refresh,
      add,
      update,
      remove,
      clear,
    }),
    [cart, loading, refresh, add, update, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider");
  }
  return context;
}
