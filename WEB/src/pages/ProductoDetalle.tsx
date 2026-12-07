import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ProductPlate } from "../components/ProductPlate";
import { QuantityStepper } from "../components/QuantityStepper";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { api } from "../lib/api";
import { money } from "../lib/format";
import type { Producto } from "../types";

export function ProductoDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { add } = useCart();

  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"info" | "error">("info");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api<Producto>(`/productos/${id}`)
      .then((data) => {
        if (active) setProducto(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar el producto"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleAdd() {
    if (!producto) return;

    if (!usuario) {
      navigate("/login", {
        state: { from: `/productos/${producto.id_producto}` },
      });
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      await add(producto.id_producto, quantity);
      setMessageType("info");
      setMessage("Referencia añadida al carrito.");
    } catch (err) {
      setMessageType("error");
      setMessage(err instanceof Error ? err.message : "No se pudo agregar");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="container page">
        <div className="product-layout">
          <div className="skeleton skeleton-media large" />
          <div>
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line tiny" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="container page">
        <div className="empty">
          <span className="empty-label mono">Referencia no disponible</span>
          <p className="empty-title">Producto no encontrado</p>
          <p className="empty-text">{error}</p>
          <Link className="btn btn-solid" to="/">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const agotado = producto.stock <= 0;

  return (
    <div className="container page">
      <nav className="breadcrumb mono">
        <Link to="/">Catálogo</Link>
        <span>/</span>
        <span>{producto.categoria.nombre}</span>
      </nav>

      <div className="product-layout">
        <div className="product-media">
          <ProductPlate
            id={producto.id_producto}
            category={producto.categoria.nombre}
            name={producto.nombre}
          />
        </div>

        <div className="product-info">
          <div className="product-meta mono">
            <span>Ref. NW-{String(producto.id_producto).padStart(4, "0")}</span>
            <span>{producto.categoria.nombre}</span>
          </div>

          <h1 className="product-title">{producto.nombre}</h1>
          <p className="product-desc">{producto.descripcion}</p>

          <div className="product-price mono">{money(producto.precio)}</div>

          <dl className="spec-table">
            <div className="spec-line">
              <dt className="mono">Categoría</dt>
              <dd>{producto.categoria.nombre}</dd>
            </div>
            <div className="spec-line">
              <dt className="mono">Disponibilidad</dt>
              <dd>
                {producto.stock} unidades ·{" "}
                <span className={agotado ? "stock-out" : "stock-ok"}>
                  {agotado ? "Agotado" : "Disponible"}
                </span>
              </dd>
            </div>
            <div className="spec-line">
              <dt className="mono">Entrega</dt>
              <dd>24–48 h</dd>
            </div>
          </dl>

          <div className="product-actions">
            <QuantityStepper
              value={quantity}
              max={Math.max(1, producto.stock)}
              disabled={agotado}
              onChange={setQuantity}
            />
            <button
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={busy || agotado}
            >
              {agotado ? "Agotado" : busy ? "Agregando" : "Agregar al carrito"}
            </button>
          </div>

          {message && (
            <p
              className={
                messageType === "error"
                  ? "alert alert-error mono"
                  : "alert alert-info mono"
              }
            >
              {message}
            </p>
          )}

          <Link className="link-underline mono" to="/">
            ← Seguir comprando
          </Link>
        </div>
      </div>
    </div>
  );
}
