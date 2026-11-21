import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext.jsx";
import { inventario } from "../../data/inventario.js";
import { eliminarProducto, listarProductos } from "../../servicios/productos";
import { mensajeDeError } from "../../servicios/errores";

const nombresGremios = {
  herreria: "Herrería",
  alquimia: "Alquimia",
  bienesGenerales: "Bienes generales",
  ropaFina: "Ropa fina",
  comida: "Comida y taberna",
  magia: "Magia",
};

export default function ProductosAdminPage() {
  const { user } = useAuth();
  const [actualizacion, setActualizacion] = useState(0);
  const [mensaje, setMensaje] = useState("");
  const [gremioFiltro, setGremioFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  useEffect(() => {
    let ignorar = false;
    async function cargar() {
      setCargando(true);
      setErrorCarga("");
      try {
        const datos = await listarProductos();
        if (!ignorar) setProductos(datos);
      } catch (error) {
        if (!ignorar) setErrorCarga(mensajeDeError(error));
      } finally {
        if (!ignorar) setCargando(false);
      }
    }
    cargar();
    return () => { ignorar = true; };
  }, [actualizacion]);
  const categorias = useMemo(() => {
    const secciones = gremioFiltro ? inventario[gremioFiltro] || [] : [];
    return secciones.length
      ? secciones.map((seccion) => seccion.titulo)
      : [...new Set(productos.map((producto) => producto.categoria))].sort();
  }, [gremioFiltro, productos]);

  const filtrados = productos.filter((producto) =>
    (!gremioFiltro || producto.gremio === gremioFiltro) &&
    (!categoriaFiltro || producto.categoria === categoriaFiltro)
  );

  function cambiarGremio(event) {
    setGremioFiltro(event.target.value);
    setCategoriaFiltro("");
  }

  function eliminar(producto) {
    if (!window.confirm(`¿Eliminar "${producto.name}" del inventario?`)) return;
    eliminarProducto(producto.id)
      .then(() => {
        setActualizacion((actual) => actual + 1);
        setMensaje("Producto eliminado.");
      })
      .catch((error) => setMensaje(mensajeDeError(error)));
  }

  return (
    <section>
      <p className="admin-eyebrow">Mantenedor</p>
      <div className="admin-toolbar">
        <div>
          <h1 className="admin-page-title">Productos</h1>
          <p className="admin-muted">Inventario de los gremios y estado de stock.</p>
        </div>
        {user?.tipo === "Administrador" && <div className="admin-detail-actions">
          <Link className="admin-button admin-button-secondary" to="/admin/stock-critico">Stock crítico</Link>
          <Link className="admin-button admin-button-primary" to="/admin/nuevo-producto">Nuevo producto</Link>
        </div>}
      </div>
      {mensaje && <p className="admin-form-success" role="status">{mensaje}</p>}
      {errorCarga && <p className="admin-form-error" role="alert">{errorCarga}</p>}
      {cargando && <p className="admin-muted" role="status">Cargando productos...</p>}

      <div className="admin-filters">
        <div className="admin-field">
          <label htmlFor="product-guild-filter">Gremio</label>
          <select className="admin-filter-select" id="product-guild-filter" onChange={cambiarGremio} value={gremioFiltro}>
            <option value="">Todos los gremios</option>
            {Object.entries(nombresGremios).map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
          </select>
        </div>
        <div className="admin-field">
          <label htmlFor="product-category-filter">Tipo de producto</label>
          <select
            className="admin-filter-select"
            id="product-category-filter"
            onChange={(event) => setCategoriaFiltro(event.target.value)}
            value={categoriaFiltro}
          >
            <option value="">Todos los tipos</option>
            {categorias.map((categoria) => <option key={categoria} value={categoria}>{categoria}</option>)}
          </select>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Código</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Categoría</th><th>Acciones</th></tr></thead>
          <tbody>
            {filtrados.map((producto) => {
              const stock = Number(producto.stock ?? 0);
              const critico = Number(producto.stockCritico ?? 0);
              return (
                <tr key={`${producto.gremio}-${producto.id}`}>
                  <td>{producto.codigo || producto.id}</td>
                  <td>{producto.name}</td>
                  <td>{Number(producto.price).toLocaleString("es-CL")} Oro</td>
                  <td>{stock}{stock <= critico && <span className="admin-stock-alert"> · Stock crítico</span>}</td>
                  <td>{nombresGremios[producto.gremio] || producto.gremio} · {producto.categoria}</td>
                  <td className="admin-actions-cell">
                    {user?.tipo === "Administrador" ? (
                      <>
                        <Link className="admin-btn-accion admin-btn-editar" to={`/admin/nuevo-producto?id=${encodeURIComponent(producto.id)}&gremio=${encodeURIComponent(producto.gremio)}`}>Editar</Link>
                        <button className="admin-btn-accion admin-btn-eliminar" onClick={() => eliminar(producto)} type="button">Eliminar</button>
                      </>
                    ) : (
                      "Solo lectura"
                    )}
                  </td>
                </tr>
              );
            })}
            {!filtrados.length && <tr><td className="admin-empty" colSpan="6">No hay productos para estos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
