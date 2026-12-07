import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function Navbar() {
  const { usuario, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link className="brand" to="/">
          <span className="brand-mark mono">NW</span>
          <span className="brand-name">Tienda NW</span>
        </Link>

        <nav className="nav-links" aria-label="Navegación principal">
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
            {count > 0 && <span className="count-badge mono">{count}</span>}
          </NavLink>
        </nav>

        <div className="nav-user">
          {usuario ? (
            <>
              <span className="nav-hello">{usuario.nombre}</span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Salir
              </button>
            </>
          ) : (
            <Link className="nav-login" to="/login">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
