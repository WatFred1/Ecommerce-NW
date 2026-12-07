import { useState } from "react";
import { Link } from "react-router-dom";
import { ProductPlate } from "../components/ProductPlate";
import { QuantityStepper } from "../components/QuantityStepper";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { money } from "../lib/format";

export function Carrito() {
  const { usuario } = useAuth();
  const { cart, loading, update, remove, clear } = useCart();

  const [busyId, setBusyId] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  async function changeQuantity(productId: number, quantity: number) {
    setBusyId(productId);
    setError("");
    try {
      await update(productId, quantity);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar");
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(productId: number) {
    setBusyId(productId);
    setError("");
    try {
      await remove(productId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar");
    } finally {
      setBusyId(null);
    }
  }

  async function clearCart() {
    setClearing(true);
    setError("");
    try {
      await clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo vaciar");
    } finally {
      setClearing(false);
    }
  }

  if (!usuario) {
    return (
      <div className="container page">
        <div className="empty">
          <span className="empty-label mono">Acceso requerido</span>
          <p className="empty-title">Tu carrito te espera</p>
          <p className="empty-text">
            Inicia sesión para guardar referencias y continuar con tu compra.
          </p>
          <Link className="btn btn-primary" to="/login" state={{ from: "/carrito" }}>
            Iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  const items = cart?.items ?? [];

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Carrito</h1>
          <span className="page-sub mono">
            {String(items.length).padStart(2, "0")}{" "}
            {items.length === 1 ? "referencia" : "referencias"}
          </span>
        </div>
        {items.length > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={clearCart}
            disabled={clearing}
          >
            {clearing ? "Vaciando" : "Vaciar"}
          </button>
        )}
      </header>

      {error && <p className="alert alert-error mono">{error}</p>}

      {loading && items.length === 0 ? (
        <div className="cart-layout">
          <div className="skeleton skeleton-block" />
          <div className="skeleton skeleton-block small" />
        </div>
      ) : items.length === 0 ? (
        <div className="empty">
          <span className="empty-label mono">Sin referencias</span>
          <p className="empty-title">El carrito está vacío</p>
          <p className="empty-text">
            Agrega algo del catálogo y aparecerá en esta ficha.
          </p>
          <Link className="btn btn-solid" to="/">
            Ver catálogo
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-table">
            <div className="cart-head mono">
              <span>Producto</span>
              <span>Precio</span>
              <span>Cantidad</span>
              <span>Subtotal</span>
              <span aria-hidden="true" />
            </div>

            {items.map((item) => (
              <div className="cart-row" key={item.id_producto}>
                <div className="cart-product">
                  <div className="cart-thumb">
                    <ProductPlate
                      id={item.id_producto}
                      category={item.producto.categoria}
                      name={item.producto.nombre}
                      compact
                    />
                  </div>
                  <div className="cart-item-info">
                    <Link
                      className="cart-item-name"
                      to={`/productos/${item.id_producto}`}
                    >
                      {item.producto.nombre}
                    </Link>
                    <span className="cart-item-price">
                      {item.producto.categoria}
                    </span>
                  </div>
                </div>

                <span className="cart-price mono">
                  {money(item.precio_unitario)}
                </span>

                <div className="cart-qty">
                  <QuantityStepper
                    value={item.cantidad}
                    max={Math.max(1, item.producto.stock)}
                    disabled={busyId === item.id_producto}
                    onChange={(quantity) =>
                      changeQuantity(item.id_producto, quantity)
                    }
                  />
                </div>

                <span className="cart-item-subtotal mono">
                  {money(item.subtotal)}
                </span>

                <button
                  className="icon-button"
                  aria-label={`Eliminar ${item.producto.nombre}`}
                  onClick={() => removeItem(item.id_producto)}
                  disabled={busyId === item.id_producto}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <aside className="summary">
            <h2 className="summary-title mono">Resumen</h2>

            <div className="summary-line">
              <span>Artículos</span>
              <span className="mono">{cart?.resumen.cantidadItems ?? 0}</span>
            </div>
            <div className="summary-line">
              <span>Envío</span>
              <span className="mono">Por calcular</span>
            </div>

            <div className="summary-total">
              <span className="mono">Total</span>
              <span className="mono">{money(cart?.resumen.total ?? 0)}</span>
            </div>

            <button className="btn btn-primary btn-block" disabled>
              Finalizar compra
            </button>
            <p className="summary-note mono">Pago en la siguiente fase</p>

            <Link className="link-underline mono" to="/">
              ← Seguir comprando
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
