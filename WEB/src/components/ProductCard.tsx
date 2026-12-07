import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { money } from "../lib/format";
import type { Producto } from "../types";
import { ProductPlate } from "./ProductPlate";

export function ProductCard({ producto }: { producto: Producto }) {
  const { usuario } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const detailPath = `/productos/${producto.id_producto}`;
  const agotado = producto.stock <= 0;

  async function handleAdd() {
    if (!usuario) {
      navigate("/login", { state: { from: detailPath } });
      return;
    }

    setBusy(true);
    setError("");
    setDone(false);

    try {
      await add(producto.id_producto, 1);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo agregar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card">
      <Link className="card-media" to={detailPath} aria-label={producto.nombre}>
        <ProductPlate
          id={producto.id_producto}
          category={producto.categoria.nombre}
          name={producto.nombre}
        />
      </Link>

      <div className="card-body">
        <div className="card-meta">
          <span>{producto.categoria.nombre}</span>
          {agotado ? (
            <span className="card-meta-alert">Agotado</span>
          ) : (
            producto.stock <= 5 && <span>Quedan {producto.stock}</span>
          )}
        </div>

        <Link className="card-title" to={detailPath}>
          {producto.nombre}
        </Link>

        <p className="card-desc">{producto.descripcion}</p>

        <div className="card-buy">
          <span className="price mono">{money(producto.precio)}</span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleAdd}
            disabled={busy || agotado}
          >
            {agotado ? "Agotado" : busy ? "Agregando" : done ? "Añadido" : "Agregar"}
          </button>
        </div>

        {error && <p className="inline-error">{error}</p>}
      </div>
    </article>
  );
}
