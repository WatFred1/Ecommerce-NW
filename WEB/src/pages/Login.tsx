import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type Mode = "login" | "register";

interface LocationState {
  from?: string;
}

export function Login() {
  const { usuario, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? "/";

  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirm, setConfirm] = useState("");

  if (usuario) {
    return <Navigate to={from} replace />;
  }

  function switchMode(next: Mode) {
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
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión");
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
        ...(phone.trim() ? { phone: phone.trim() } : {}),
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
      <div className="auth-layout">
        <aside className="auth-aside">
          <span className="brand-mark mono">NW</span>

          <h1 className="auth-aside-title">
            Entra.
            <br />
            Pide.
            <br />
            Listo.
          </h1>

          <p className="auth-aside-text">
            Tu carrito, tus datos y tus compras en un solo lugar.
          </p>
        </aside>

        <div className="auth-panel">
          <div className="auth-panel-head">
            <h2 className="auth-title">
              {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
            </h2>
            <span className="mono">
              {mode === "login" ? "02 campos" : "05 campos"}
            </span>
          </div>

          <div className="tabs" role="tablist">
            <button
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "tab active" : "tab"}
              onClick={() => switchMode("login")}
            >
              Entrar
            </button>
            <button
              role="tab"
              aria-selected={mode === "register"}
              className={mode === "register" ? "tab active" : "tab"}
              onClick={() => switchMode("register")}
            >
              Registrarme
            </button>
          </div>

          {error && <p className="alert alert-error mono">{error}</p>}

          {mode === "login" ? (
            <form className="form" onSubmit={handleLogin}>
              <label className="field">
                <span className="mono">Correo</span>
                <input
                  className="input"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="cliente@tienda.com"
                />
              </label>

              <label className="field">
                <span className="mono">Contraseña</span>
                <input
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                />
              </label>

              <button className="btn btn-primary btn-block" disabled={busy}>
                {busy ? "Entrando" : "Entrar"}
              </button>

              <div className="demo-box">
                <span className="mono">Cuenta de prueba</span>
                <span>cliente@tienda.com · Cliente123456</span>
              </div>
            </form>
          ) : (
            <form className="form" onSubmit={handleRegister}>
              <div className="field-row">
                <label className="field">
                  <span className="mono">Nombre</span>
                  <input
                    className="input"
                    required
                    minLength={2}
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    placeholder="Ana"
                  />
                </label>
                <label className="field">
                  <span className="mono">Apellido</span>
                  <input
                    className="input"
                    required
                    minLength={2}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    placeholder="Ramírez"
                  />
                </label>
              </div>

              <label className="field">
                <span className="mono">Correo</span>
                <input
                  className="input"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="ana@correo.com"
                />
              </label>

              <label className="field">
                <span className="mono">Teléfono (opcional)</span>
                <input
                  className="input"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="555 123 4567"
                />
              </label>

              <div className="field-row">
                <label className="field">
                  <span className="mono">Contraseña</span>
                  <input
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Mínimo 8"
                  />
                </label>
                <label className="field">
                  <span className="mono">Confirmar</span>
                  <input
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    placeholder="Repite"
                  />
                </label>
              </div>

              <button className="btn btn-primary btn-block" disabled={busy}>
                {busy ? "Creando cuenta" : "Crear cuenta"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
