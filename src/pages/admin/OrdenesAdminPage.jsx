import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listarOrdenes } from "../../servicios/ordenes";
import { mensajeDeError } from "../../servicios/errores";

const formatoFecha = (fecha) => {
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? "Fecha no disponible" : valor.toLocaleString("es-CL");
};

export default function OrdenesAdminPage() {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignorar = false;
    listarOrdenes()
      .then((datos) => { if (!ignorar) setOrdenes(datos); })
      .catch((errorCarga) => { if (!ignorar) setError(mensajeDeError(errorCarga)); })
      .finally(() => { if (!ignorar) setCargando(false); });
    return () => { ignorar = true; };
  }, []);

  return (
    <section>
      <p className="admin-eyebrow">Panel</p>
      <h1 className="admin-page-title">Órdenes / boletas</h1>
      <p className="admin-muted">Consulta las órdenes y muestra la boleta de cada compra.</p>
      {cargando && <p className="admin-muted" role="status">Cargando órdenes...</p>}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Número</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th>Boleta</th></tr></thead>
          <tbody>
            {ordenes.length ? ordenes.map((orden) => (
              <tr key={orden.id}>
                <td>#{orden.id}</td>
                <td>{orden.cliente || "Viajero"}</td>
                <td>{formatoFecha(orden.fecha)}</td>
                <td>{orden.estado || "Sin estado"}</td>
                <td><Link to={`/admin/ordenes/${encodeURIComponent(orden.id)}`}>Mostrar boleta</Link></td>
              </tr>
            )) : <tr><td className="admin-empty" colSpan="5">No hay órdenes registradas.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
