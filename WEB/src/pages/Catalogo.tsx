import { useEffect, useState, type FormEvent } from "react";
import { ProductCard } from "../components/ProductCard";
import { api, request } from "../lib/api";
import type { Categoria, Meta, Producto } from "../types";

const PAGE_SIZE = 12;

export function Catalogo() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api<Categoria[]>("/categorias")
      .then(setCategorias)
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
      sort,
    });

    if (q) params.set("q", q);
    if (categoryId) params.set("category_id", categoryId);

    setLoading(true);
    setError("");

    request<{ data: Producto[]; meta: Meta }>(`/productos?${params.toString()}`)
      .then((payload) => {
        if (!active) return;
        setProductos(payload.data);
        setMeta(payload.meta);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "No se pudo cargar el catálogo"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, categoryId, sort, page, reload]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    setQ(search.trim());
  }

  const totalCatalogo =
    categorias.reduce(
      (total, categoria) => total + (categoria.total_productos ?? 0),
      0
    ) || meta?.total || 0;

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-main">
            <h1 className="hero-title">
              Suministros
              <br />
              de diario
            </h1>

            <p className="hero-text">
              Tecnología, hogar, moda y deporte. Precio claro, stock real y
              entrega en 24 a 48 horas.
            </p>

            <a className="hero-link mono" href="#catalogo">
              Ver referencias ↓
            </a>
          </div>

          <aside className="spec-panel" aria-label="Datos del catálogo">
            <div className="spec-row">
              <span>Referencias</span>
              <strong className="mono">
                {String(totalCatalogo).padStart(2, "0")}
              </strong>
            </div>
            <div className="spec-row">
              <span>Categorías</span>
              <strong className="mono">
                {String(categorias.length).padStart(2, "0")}
              </strong>
            </div>
            <div className="spec-row">
              <span>Entrega</span>
              <strong className="mono">24–48 h</strong>
            </div>
          </aside>
        </div>
      </section>

      <section className="container catalog-section" id="catalogo">
        <div className="catalog-layout">
          <aside className="filters" aria-label="Filtros del catálogo">
            <form className="filter-block" onSubmit={handleSearch}>
              <span className="filter-title">Buscar</span>
              <input
                className="input"
                type="search"
                placeholder="Nombre del producto"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button className="btn btn-ghost btn-sm btn-block" type="submit">
                Buscar
              </button>
            </form>

            <div className="filter-block">
              <span className="filter-title">Categoría</span>
              <div className="filter-cats">
                <button
                  type="button"
                  className={!categoryId ? "cat-button active" : "cat-button"}
                  onClick={() => {
                    setCategoryId("");
                    setPage(1);
                  }}
                >
                  Todas
                </button>

                {categorias.map((categoria) => (
                  <button
                    key={categoria.id_categoria}
                    type="button"
                    className={
                      categoryId === String(categoria.id_categoria)
                        ? "cat-button active"
                        : "cat-button"
                    }
                    onClick={() => {
                      setCategoryId(String(categoria.id_categoria));
                      setPage(1);
                    }}
                  >
                    {categoria.nombre}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-block">
              <span className="filter-title">Orden</span>
              <select
                className="input"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                aria-label="Ordenar productos"
              >
                <option value="recent">Más recientes</option>
                <option value="price_asc">Precio: menor a mayor</option>
                <option value="price_desc">Precio: mayor a menor</option>
                <option value="name_asc">Nombre: A–Z</option>
              </select>
            </div>

            {q && (
              <button
                type="button"
                className="link-underline mono"
                onClick={() => {
                  setSearch("");
                  setQ("");
                  setPage(1);
                }}
              >
                Limpiar «{q}»
              </button>
            )}
          </aside>

          <div className="catalog-main">
            <header className="catalog-head">
              <h2 className="catalog-title">Referencias</h2>
              <span className="catalog-count mono">
                {loading ? "Cargando" : `${meta?.total ?? 0} resultados`}
              </span>
            </header>

            {loading ? (
              <div className="grid">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div className="card skeleton-card" key={index}>
                    <div className="skeleton skeleton-media" />
                    <div className="card-body">
                      <div className="skeleton skeleton-line short" />
                      <div className="skeleton skeleton-line" />
                      <div className="skeleton skeleton-line tiny" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="empty">
                <p className="empty-title">No pudimos abrir el catálogo</p>
                <p className="empty-text">{error}</p>
                <button
                  className="btn btn-solid"
                  onClick={() => setReload((current) => current + 1)}
                >
                  Reintentar
                </button>
              </div>
            ) : productos.length === 0 ? (
              <div className="empty">
                <p className="empty-title">Sin resultados</p>
                <p className="empty-text">
                  Cambia la categoría o limpia la búsqueda.
                </p>
              </div>
            ) : (
              <div className="grid">
                {productos.map((producto) => (
                  <ProductCard
                    key={producto.id_producto}
                    producto={producto}
                  />
                ))}
              </div>
            )}

            {meta && meta.totalPages > 1 && (
              <nav className="pagination" aria-label="Paginación">
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Anterior
                </button>
                <span className="mono">
                  {meta.page} / {meta.totalPages}
                </span>
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Siguiente
                </button>
              </nav>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
