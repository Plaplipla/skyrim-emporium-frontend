import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listarStockCritico } from "../../servicios/ordenes";
import { normalizarProducto } from "../../servicios/productos";
import { mensajeDeError } from "../../servicios/errores";

export default function StockCriticoAdminPage() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignorar = false;
    listarStockCritico()
      .then((datos) => { if (!ignorar) setProductos(datos.map(normalizarProducto)); })
      .catch((errorCarga) => { if (!ignorar) setError(mensajeDeError(errorCarga)); })
      .finally(() => { if (!ignorar) setCargando(false); });
    return () => { ignorar = true; };
  }, []);

  return (
    <section>
      <p className="admin-eyebrow">Inventario</p>
      <h1 className="admin-page-title">Listado de productos críticos</h1>
      <p className="admin-muted">Mínimo crítico: 1 unidad para stocks de 0 a 4, 3 unidades de 5 a 19 y 5 unidades desde 20. Se incluyen ejemplos para cada nivel.</p>
      {cargando && <p className="admin-muted" role="status">Cargando inventario...</p>}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Producto</th><th>Gremio</th><th>Categoría</th><th>Stock actual</th><th>Mínimo</th><th>Acción</th></tr></thead>
          <tbody>
            {productos.map((producto) => (
              <tr key={`${producto.gremio}-${producto.id}`}>
                <td>{producto.name}</td><td>{producto.gremio}</td><td>{producto.categoria}</td>
                <td><strong className="admin-stock-alert">{producto.stock ?? 0}</strong></td>
                <td>{producto.stockCritico ?? 0}</td>
                <td className="admin-actions-cell">
                  <Link className="admin-btn-accion admin-btn-actualizar" to={`/admin/nuevo-producto?id=${encodeURIComponent(producto.id)}&gremio=${encodeURIComponent(producto.gremio)}`}>Actualizar</Link>
                </td>
              </tr>
            ))}
            {!productos.length && <tr><td className="admin-empty" colSpan="6">No hay productos con stock crítico.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
