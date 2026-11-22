import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { obtenerUsuario } from "../../servicios/usuarios";
import { mensajeDeError } from "../../servicios/errores";

export default function UsuarioDetalleAdminPage() {
  const { run } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignorar = false;
    obtenerUsuario(run)
      .then((datos) => { if (!ignorar) setUsuario(datos); })
      .catch((errorCarga) => { if (!ignorar) setError(mensajeDeError(errorCarga)); })
      .finally(() => { if (!ignorar) setCargando(false); });
    return () => { ignorar = true; };
  }, [run]);

  if (cargando) return <p className="admin-muted" role="status">Cargando usuario...</p>;
  if (error || !usuario) {
    return <section><h1 className="admin-page-title">{error ? "No se pudo cargar el usuario" : "Usuario no encontrado"}</h1>{error && <p className="admin-form-error" role="alert">{error}</p>}<Link to="/admin/usuarios">Volver a usuarios</Link></section>;
  }

  return (
    <section>
      <Link className="admin-back-link" to="/admin/usuarios">← Volver a usuarios</Link>
      <p className="admin-eyebrow">Cuenta</p>
      <h1 className="admin-page-title">{usuario.nombre} {usuario.apellidos}</h1>
      <div className="admin-detail-card">
        <p><strong>RUN:</strong> {usuario.run}</p>
        <p><strong>Correo:</strong> {usuario.correo}</p>
        <p><strong>Tipo:</strong> {usuario.tipo}</p>
        <p><strong>Fecha de nacimiento:</strong> {usuario.fechaNacimiento || "No informada"}</p>
        <p><strong>Dirección:</strong> {[usuario.direccion, usuario.comuna, usuario.region].filter(Boolean).join(", ") || "No informada"}</p>
      </div>
      <div className="admin-detail-actions">
        <Link className="admin-button admin-button-primary" to={`/admin/nuevo-usuario?run=${encodeURIComponent(usuario.run)}`}>Editar usuario</Link>
        <Link className="admin-button admin-button-secondary" to={`/admin/usuarios/${encodeURIComponent(usuario.run)}/historial`}>Historial de compras</Link>
      </div>
    </section>
  );
}
