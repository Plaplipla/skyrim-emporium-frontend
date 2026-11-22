import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { obtenerHistorial, obtenerUsuario } from "../../servicios/usuarios";
import { mensajeDeError } from "../../servicios/errores";

const formatoFecha = (fecha) => {
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? "Fecha no disponible" : valor.toLocaleString("es-CL");
};

export default function HistorialComprasAdminPage() {
  const { run } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignorar = false;
    Promise.all([obtenerUsuario(run), obtenerHistorial(run)])
      .then(([datosUsuario, historial]) => {
        if (!ignorar) {
          setUsuario(datosUsuario);
          setOrdenes(historial);
        }
      })
      .catch((errorCarga) => { if (!ignorar) setError(mensajeDeError(errorCarga)); })
      .finally(() => { if (!ignorar) setCargando(false); });
    return () => { ignorar = true; };
  }, [run]);

  if (cargando) return <p className="admin-muted" role="status">Cargando historial...</p>;
  if (error || !usuario) {
    return <section><h1 className="admin-page-title">No se pudo cargar el historial</h1>{error && <p className="admin-form-error" role="alert">{error}</p>}<Link to="/admin/usuarios">Volver a usuarios</Link></section>;
  }

  return (
    <section>
      <Link className="admin-back-link" to={`/admin/usuarios/${encodeURIComponent(usuario.run)}`}>← Volver al usuario</Link>
      <p className="admin-eyebrow">Historial de compras</p>
      <h1 className="admin-page-title">{usuario.nombre} {usuario.apellidos}</h1>
      <p className="admin-muted">{usuario.correo}</p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Número</th><th>Fecha</th><th>Estado</th><th>Productos</th><th>Total</th><th>Boleta</th></tr></thead>
          <tbody>
            {ordenes.map((orden) => (
              <tr key={orden.id}>
                <td>#{orden.id}</td><td>{formatoFecha(orden.fecha)}</td><td>{orden.estado || "Sin estado"}</td>
                <td>{(orden.items || []).reduce((total, item) => total + Number(item.cantidad ?? 0), 0)}</td>
                <td>{Number(orden.total || 0).toLocaleString("es-CL")} Oro</td>
                <td><Link to={`/admin/ordenes/${encodeURIComponent(orden.id)}`}>Mostrar boleta</Link></td>
              </tr>
            ))}
            {!ordenes.length && <tr><td className="admin-empty" colSpan="6">Este usuario no tiene compras registradas.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
