import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext.jsx";
import { eliminarUsuario, listarUsuarios } from "../../servicios/usuarios";
import { mensajeDeError } from "../../servicios/errores";

export default function UsuariosAdminPage() {
  const { user } = useAuth();
  const [actualizacion, setActualizacion] = useState(0);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignorar = false;
    listarUsuarios()
      .then((datos) => { if (!ignorar) setUsuarios(datos); })
      .catch((errorCarga) => { if (!ignorar) setError(mensajeDeError(errorCarga)); })
      .finally(() => { if (!ignorar) setCargando(false); });
    return () => { ignorar = true; };
  }, [actualizacion]);

  async function eliminar(usuario) {
    if (usuario.run === user?.run) {
      setMensaje("No puedes eliminar la cuenta con la que tienes la sesión iniciada.");
      return;
    }
    if (!window.confirm(`¿Eliminar la cuenta de ${usuario.nombre} ${usuario.apellidos}?`)) return;
    try {
      await eliminarUsuario(usuario.run);
      setActualizacion((actual) => actual + 1);
      setMensaje("Usuario eliminado.");
    } catch (errorEliminar) {
      setError(mensajeDeError(errorEliminar));
    }
  }

  return (
    <section>
      <p className="admin-eyebrow">Mantenedor</p>
      <div className="admin-toolbar">
        <div>
          <h1 className="admin-page-title">Usuarios</h1>
          <p className="admin-muted">Cuentas de clientes, vendedores y administradores.</p>
        </div>
        <Link className="admin-button admin-button-primary" to="/admin/nuevo-usuario">Nuevo usuario</Link>
      </div>
      {mensaje && <p className="admin-form-success" role="status">{mensaje}</p>}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
      {cargando && <p className="admin-muted" role="status">Cargando usuarios...</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>RUN</th><th>Nombre</th><th>Apellidos</th><th>Correo</th><th>Tipo</th><th>Acciones</th></tr></thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.run}>
                <td>{usuario.run}</td>
                <td>{usuario.nombre}</td>
                <td>{usuario.apellidos}</td>
                <td>{usuario.correo}</td>
                <td>{usuario.tipo}</td>
                <td className="admin-actions-cell">
                  <Link className="admin-btn-accion admin-btn-ver" to={`/admin/usuarios/${encodeURIComponent(usuario.run)}`}>Ver</Link>
                  <Link className="admin-btn-accion admin-btn-editar" to={`/admin/nuevo-usuario?run=${encodeURIComponent(usuario.run)}`}>Editar</Link>
                  <button className="admin-btn-accion admin-btn-eliminar" disabled={usuario.run === user?.run} onClick={() => eliminar(usuario)} type="button">Eliminar</button>
                </td>
              </tr>
            ))}
            {!usuarios.length && <tr><td className="admin-empty" colSpan="6">No hay usuarios registrados.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
