import { useEffect, useState } from "react";
import { Link } from "react-router";
import { obtenerReportesAdmin } from "../../servicios/ordenes";
import { mensajeDeError } from "../../servicios/errores";

const formatoFecha = (fecha) => {
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? "Fecha no disponible" : valor.toLocaleString("es-CL");
};

export default function ReportesAdminPage() {
  const [reporte, setReporte] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignorar = false;
    obtenerReportesAdmin()
      .then((datos) => { if (!ignorar) setReporte(datos); })
      .catch((errorCarga) => { if (!ignorar) setError(mensajeDeError(errorCarga)); });
    return () => { ignorar = true; };
  }, []);

  if (error) return <section><h1 className="admin-page-title">No se pudo cargar el reporte</h1><p className="admin-form-error" role="alert">{error}</p></section>;
  if (!reporte) return <p className="admin-muted" role="status">Cargando reportes...</p>;

  return (
    <section>
      <p className="admin-eyebrow">Análisis</p>
      <h1 className="admin-page-title">Reportes</h1>
      <p className="admin-muted">Resumen de ventas registradas y estado del inventario.</p>
      <div className="admin-card-grid">
        <article className="admin-stat-card"><span>Ingresos registrados</span><strong>{Number(reporte.ingresos).toLocaleString("es-CL")} Oro</strong><small>Según las órdenes de la API</small></article>
        <article className="admin-stat-card"><span>Órdenes</span><strong>{reporte.ordenes}</strong><small>Compras registradas</small></article>
        <Link className="admin-stat-card" to="/admin/stock-critico">
          <span>Stock crítico</span>
          <strong>{reporte.productosCriticos}</strong>
          <small>Ver productos críticos →</small>
        </Link>
      </div>
      <h2 className="admin-section-title">Productos más vendidos</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th></tr></thead>
          <tbody>
            {(reporte.masVendidos ?? []).map((item) => <tr key={item.nombre}><td>{item.nombre}</td><td>{item.unidades}</td><td>{Number(item.ingresos).toLocaleString("es-CL")} Oro</td></tr>)}
            {!reporte.masVendidos?.length && <tr><td className="admin-empty" colSpan="3">Todavía no hay compras para generar este reporte.</td></tr>}
          </tbody>
        </table>
      </div>
      <h2 className="admin-section-title">Órdenes recientes</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Número</th><th>Cliente</th><th>Fecha</th><th>Total</th></tr></thead>
          <tbody>
            {(reporte.ordenesRecientes ?? []).map((orden) => (
              <tr key={orden.id}><td><Link to={`/admin/ordenes/${encodeURIComponent(orden.id)}`}>#{orden.id}</Link></td><td>{orden.cliente || "Viajero"}</td><td>{formatoFecha(orden.fecha)}</td><td>{Number(orden.total || 0).toLocaleString("es-CL")} Oro</td></tr>
            ))}
            {!reporte.ordenesRecientes?.length && <tr><td className="admin-empty" colSpan="4">No hay órdenes registradas.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
