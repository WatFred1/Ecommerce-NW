import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { Carrito } from "./pages/Carrito";
import { Catalogo } from "./pages/Catalogo";
import { Login } from "./pages/Login";
import { ProductoDetalle } from "./pages/ProductoDetalle";

function NotFound() {
  return (
    <div className="container page">
      <div className="empty">
        <span className="empty-label mono">Error 404</span>
        <p className="empty-title">Página no encontrada</p>
        <p className="empty-text">
          La dirección que buscas no existe o cambió de lugar.
        </p>
        <Link className="btn btn-solid" to="/">
          Volver al catálogo
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="app-shell">
            <Navbar />

            <main className="app-main">
              <Routes>
                <Route path="/" element={<Catalogo />} />
                <Route path="/productos/:id" element={<ProductoDetalle />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            <footer className="footer">
              <div className="container footer-inner">
                <span>Tienda NW © 2026</span>
                <span>Catálogo general</span>
              </div>
            </footer>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
