import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  api,
  clearSession,
  getStoredUser,
  money,
  saveSession,
} from "./api";
import type {
  Cart,
  Categoria,
  LoginResponse,
  Producto,
  RegisterInput,
  Usuario,
} from "./api";

interface AuthValue {
  usuario: Usuario | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(getStoredUser);

  const logout = useCallback(() => {
    clearSession();
    setUsuario(null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    saveSession(data.accessToken, data.usuario);
    setUsuario(data.usuario);
  }, []);

  const register = useCallback(
    async (input: RegisterInput) => {
      await api("/auth/register", { method: "POST", body: input });
      await login(input.email, input.password);
    },
    [login]
  );

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("auth:unauthorized", handler);
    return () => window.removeEventListener("auth:unauthorized", handler);
  }, [logout]);

  const value = useMemo(
    () => ({ usuario, login, register, logout }),
    [usuario, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return value;
}

interface CartValue {
  cart: Cart | null;
  loading: boolean;
  count: number;
  add: (productId: number, quantity?: number) => Promise<void>;
  update: (productId: number, quantity: number) => Promise<void>;
  remove: (productId: number) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartValue | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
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

  const run = useCallback(async (request: Promise<Cart>) => {
    setLoading(true);
    try {
      setCart(await request);
    } finally {
      setLoading(false);
    }
  }, []);

  const add = useCallback(
    (productId: number, quantity = 1) =>
      run(
        api<Cart>("/carrito/items", {
          method: "POST",
          body: { product_id: productId, quantity },
        })
      ),
    [run]
  );

  const update = useCallback(
    (productId: number, quantity: number) =>
      run(
        api<Cart>(`/carrito/items/${productId}`, {
          method: "PATCH",
          body: { quantity },
        })
      ),
    [run]
  );

  const remove = useCallback(
    (productId: number) =>
      run(api<Cart>(`/carrito/items/${productId}`, { method: "DELETE" })),
    [run]
  );

  const clear = useCallback(
    () => run(api<Cart>("/carrito", { method: "DELETE" })),
    [run]
  );

  const value = useMemo(
    () => ({
      cart,
      loading,
      count: cart?.resumen.cantidadItems ?? 0,
      add,
      update,
      remove,
      clear,
    }),
    [cart, loading, add, update, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart debe usarse dentro de CartProvider");
  return value;
}

function Thumb({ name, small }: { name: string; small?: boolean }) {
  const initials = name.trim().slice(0, 2).toUpperCase() || "NW";

  return (
    <div className={small ? "thumb thumb-sm" : "thumb"} aria-hidden="true">
      {initials}
    </div>
  );
}

function Navbar() {
  const { usuario, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link className="brand" to="/">
          Tienda NW
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Catálogo
          </NavLink>
          <NavLink
            to="/carrito"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Carrito
            {count > 0 && <span className="count">{count}</span>}
          </NavLink>
        </nav>

        <div className="nav-user">
          {usuario ? (
            <>
              <span className="hello">{usuario.nombre}</span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                Salir
              </button>
            </>
          ) : (
            <Link className="nav-link" to="/login">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function ProductCard({ producto }: { producto: Producto }) {
  const { usuario } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const path = `/productos/${producto.id_producto}`;
  const agotado = producto.stock <= 0;

  async function handleAdd() {
    if (!usuario) {
      navigate("/login", { state: { from: path } });
      return;
    }

    setBusy(true);
    setError("");

    try {
      await add(producto.id_producto);
      setDone(true);
      window.setTimeout(() => setDone(false), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo agregar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card">
      <Link to={path} aria-label={producto.nombre}>
        <Thumb name={producto.nombre} />
      </Link>

      <div className="card-body">
        <span className="card-category">{producto.categoria.nombre}</span>
        <Link className="card-name" to={path}>
          {producto.nombre}
        </Link>

        <div className="card-bottom">
          <span className="price">{money(producto.precio)}</span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleAdd}
            disabled={busy || agotado}
          >
            {agotado ? "Agotado" : busy ? "..." : done ? "Añadido" : "Agregar"}
          </button>
        </div>

        {error && <p className="inline-error">{error}</p>}
      </div>
    </article>
  );
}

function CatalogPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Categoria[]>("/categorias")
      .then(setCategorias)
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ limit: "50" });

    if (q) params.set("q", q);
    if (category) params.set("category_id", category);

    setLoading(true);
    setError("");

    api<Producto[]>(`/productos?${params.toString()}`)
      .then((list) => {
        if (active) setProductos(list);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "No se pudo cargar");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    setQ(search.trim());
  }

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Compra fácil</h1>
          <p>Tecnología, hogar, moda y deporte. Precio claro y stock real.</p>
        </div>
      </section>

      <section className="container page">
        <form className="toolbar" onSubmit={handleSearch}>
          <input
            className="input search"
            type="search"
            placeholder="Buscar producto"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((item) => (
              <option key={item.id_categoria} value={item.id_categoria}>
                {item.nombre}
              </option>
            ))}
          </select>

          <button className="btn btn-primary" type="submit">
            Buscar
          </button>
        </form>

        <p className="result-count">
          {loading ? "Cargando..." : `${productos.length} productos`}
        </p>

        {error ? (
          <div className="empty">
            <h2>No se pudo cargar</h2>
            <p>{error}</p>
          </div>
        ) : loading ? (
          <p className="loading">Cargando...</p>
        ) : productos.length === 0 ? (
          <div className="empty">
            <h2>Sin resultados</h2>
            <p>Prueba con otra búsqueda o categoría.</p>
          </div>
        ) : (
          <div className="grid">
            {productos.map((producto) => (
              <ProductCard key={producto.id_producto} producto={producto} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function ProductPage() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();

  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);

    api<Producto>(`/productos/${id}`)
      .then((data) => {
        if (active) setProducto(data);
      })
      .catch(() => {
        if (active) setProducto(null);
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
      navigate("/login", { state: { from: `/productos/${producto.id_producto}` } });
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      await add(producto.id_producto, quantity);
      setMessage("Agregado al carrito.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo agregar");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="container page">
        <p className="loading">Cargando...</p>
      </div>
    );
  }

  if (!producto) {
    return (
      <div className="container page">
        <div className="empty">
          <h2>Producto no encontrado</h2>
          <p>Puede que ya no esté disponible.</p>
          <Link className="btn btn-primary" to="/">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const agotado = producto.stock <= 0;

  return (
    <div className="container page">
      <Link className="back" to="/">
        ← Volver al catálogo
      </Link>

      <div className="detail">
        <Thumb name={producto.nombre} />

        <div className="detail-info">
          <span className="category">{producto.categoria.nombre}</span>
          <h1 className="detail-title">{producto.nombre}</h1>
          <p className="detail-desc">{producto.descripcion}</p>
          <span className="price-lg">{money(producto.precio)}</span>
          <span className={agotado ? "stock out" : "stock"}>
            {agotado ? "Sin existencias" : `${producto.stock} disponibles`}
          </span>

          <div className="actions">
            <div className="qty">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((value) => Math.min(producto.stock, value + 1))
                }
                disabled={quantity >= producto.stock}
              >
                +
              </button>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={busy || agotado}
            >
              {agotado ? "Agotado" : busy ? "Agregando..." : "Agregar al carrito"}
            </button>
          </div>

          {message && <p className="alert">{message}</p>}
        </div>
      </div>
    </div>
  );
}

function CartPage() {
  const { usuario } = useAuth();
  const { cart, loading, update, remove, clear } = useCart();

  const [busyId, setBusyId] = useState<number | null>(null);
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

  if (!usuario) {
    return (
      <div className="container page">
        <div className="empty">
          <h2>Tu carrito</h2>
          <p>Inicia sesión para guardar productos y ver tu carrito.</p>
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
      <div className="page-header">
        <h1>Carrito</h1>
        {items.length > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={() => void clear()}>
            Vaciar
          </button>
        )}
      </div>

      {error && <p className="alert">{error}</p>}

      {loading && items.length === 0 ? (
        <p className="loading">Cargando...</p>
      ) : items.length === 0 ? (
        <div className="empty">
          <h2>El carrito está vacío</h2>
          <p>Agrega algo del catálogo y aparecerá aquí.</p>
          <Link className="btn btn-primary" to="/">
            Ver catálogo
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => (
              <div className="cart-item" key={item.id_producto}>
                <Thumb name={item.producto.nombre} small />

                <div className="cart-info">
                  <Link
                    className="cart-name"
                    to={`/productos/${item.id_producto}`}
                  >
                    {item.producto.nombre}
                  </Link>
                  <span className="cart-unit">
                    {money(item.precio_unitario)} c/u
                  </span>
                </div>

                <div className="qty">
                  <button
                    type="button"
                    disabled={busyId === item.id_producto || item.cantidad <= 1}
                    onClick={() =>
                      changeQuantity(item.id_producto, item.cantidad - 1)
                    }
                  >
                    −
                  </button>
                  <span>{item.cantidad}</span>
                  <button
                    type="button"
                    disabled={
                      busyId === item.id_producto ||
                      item.cantidad >= item.producto.stock
                    }
                    onClick={() =>
                      changeQuantity(item.id_producto, item.cantidad + 1)
                    }
                  >
                    +
                  </button>
                </div>

                <span className="cart-subtotal">{money(item.subtotal)}</span>

                <button
                  className="remove"
                  aria-label={`Eliminar ${item.producto.nombre}`}
                  disabled={busyId === item.id_producto}
                  onClick={() => removeItem(item.id_producto)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <aside className="summary">
            <h2>Resumen</h2>
            <div className="summary-row">
              <span>Productos</span>
              <span>{cart?.resumen.cantidadItems ?? 0}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>{money(cart?.resumen.total ?? 0)}</span>
            </div>
            <button className="btn btn-primary btn-block" disabled>
              Finalizar compra
            </button>
            <p className="summary-note">Pago en la siguiente fase</p>
          </aside>
        </div>
      )}
    </div>
  );
}

function LoginPage() {
  const { usuario, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [confirm, setConfirm] = useState("");

  if (usuario) {
    return <Navigate to={from} replace />;
  }

  function switchMode(next: "login" | "register") {
    setMode(next);
    setError("");
  }

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo entrar");
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setBusy(true);

    try {
      await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container page">
      <div className="auth">
        <h1>{mode === "login" ? "Iniciar sesión" : "Crear cuenta"}</h1>
        <p className="auth-sub">
          {mode === "login"
            ? "Entra para guardar tu carrito."
            : "Crea una cuenta para comprar."}
        </p>

        <div className="tabs">
          <button
            className={mode === "login" ? "tab active" : "tab"}
            onClick={() => switchMode("login")}
          >
            Entrar
          </button>
          <button
            className={mode === "register" ? "tab active" : "tab"}
            onClick={() => switchMode("register")}
          >
            Registrarme
          </button>
        </div>

        {error && <p className="alert">{error}</p>}

        {mode === "login" ? (
          <form className="form" onSubmit={handleLogin}>
            <label className="field">
              <span>Correo</span>
              <input
                className="input"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="cliente@tienda.com"
              />
            </label>

            <label className="field">
              <span>Contraseña</span>
              <input
                className="input"
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
              />
            </label>

            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? "Entrando..." : "Entrar"}
            </button>

            <div className="demo">
              <strong>Cuenta de prueba</strong>
              cliente@tienda.com · Cliente123456
            </div>
          </form>
        ) : (
          <form className="form" onSubmit={handleRegister}>
            <div className="field-row">
              <label className="field">
                <span>Nombre</span>
                <input
                  className="input"
                  required
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </label>
              <label className="field">
                <span>Apellido</span>
                <input
                  className="input"
                  required
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                />
              </label>
            </div>

            <label className="field">
              <span>Correo</span>
              <input
                className="input"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>

            <div className="field-row">
              <label className="field">
                <span>Contraseña</span>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <label className="field">
                <span>Confirmar</span>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={8}
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                />
              </label>
            </div>

            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="container page">
      <div className="empty">
        <h2>Página no encontrada</h2>
        <p>La dirección que buscas no existe.</p>
        <Link className="btn btn-primary" to="/">
          Volver al catálogo
        </Link>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <span>Tienda NW © 2026</span>
        <span>Proyecto escolar</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="shell">
            <Navbar />
            <main className="main">
              <Routes>
                <Route path="/" element={<CatalogPage />} />
                <Route path="/productos/:id" element={<ProductPage />} />
                <Route path="/carrito" element={<CartPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
