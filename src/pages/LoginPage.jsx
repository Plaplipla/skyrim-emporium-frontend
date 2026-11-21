import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import "./admin/admin.css";
import { mensajeDeError } from "../servicios/errores";

function destinoPorRol(tipo) {
  if (tipo === "Administrador") return "/admin/inicio";
  if (tipo === "Vendedor") return "/admin/productos";
  return "/";
}

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");

  if (user) return <Navigate to={destinoPorRol(user.tipo)} replace />;

  async function manejarEnvio(event) {
    event.preventDefault();
    if (!correo.trim() || !contrasena) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }

    try {
      const iniciado = await login(correo, contrasena);
      if (!iniciado) {
        setError("El correo o la contraseña no son correctos.");
        return;
      }
      const usuario = JSON.parse(sessionStorage.getItem("skyrimSesion"));
      navigate(destinoPorRol(usuario.tipo), { replace: true });
    } catch (error) {
      setError(mensajeDeError(error));
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <Link className="admin-back-link" to="/">← Volver a la tienda</Link>
        <img src="/assets/img/skyrim-logo.png" alt="Skyrim Emporium" />
        <h1>Inicio de sesión</h1>
        <p>Gremios y Mercaderes de Skyrim</p>

        <form onSubmit={manejarEnvio} noValidate>
          <label htmlFor="login-email">Correo electrónico</label>
          <input
            autoComplete="username"
            id="login-email"
            maxLength={100}
            onChange={(event) => setCorreo(event.target.value)}
            placeholder="correo@example.com"
            type="email"
            value={correo}
          />

          <label htmlFor="login-password">Contraseña</label>
          <input
            autoComplete="current-password"
            id="login-password"
            maxLength={10}
            onChange={(event) => setContrasena(event.target.value)}
            placeholder="Ingresa tu contraseña"
            type="password"
            value={contrasena}
          />

          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <button className="admin-button admin-button-primary w-100" type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Entrar a Skyrim"}
          </button>
        </form>
        {searchParams.get("registro") === "ok" && (
          <p className="admin-form-success" role="status">Cuenta creada. Ya puedes iniciar sesión.</p>
        )}
        <p className="admin-login-register">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </section>
    </main>
  );
}
