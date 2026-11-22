import { useEffect, useState } from "react";
import { Link } from "react-router";
import { actualizarCategoria, eliminarCategoria, listarCategorias } from "../../servicios/categorias";
import { mensajeDeError } from "../../servicios/errores";

export default function CategoriasAdminPage() {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(null);
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = async () => {
    setCargando(true);
    try {
      setCategorias(await listarCategorias());
    } catch (errorCarga) {
      setError(mensajeDeError(errorCarga));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  function iniciarEdicion(categoria) {
    setEditando(categoria.id);
    setNombre(categoria.titulo);
    setMensaje("");
  }

  async function guardarEdicion(event) {
    event.preventDefault();
    const categoria = categorias.find((item) => item.id === editando);
    try {
      await actualizarCategoria(editando, { gremio: categoria.gremio, titulo: nombre.trim() });
      await cargar();
      setEditando(null);
      setMensaje("Categoría actualizada.");
      setError("");
    } catch (errorGuardar) {
      setError(mensajeDeError(errorGuardar));
    }
  }

  async function eliminar(categoria) {
    if (categoria.productos > 0) {
      setMensaje("No se puede eliminar una categoría que todavía tiene productos.");
      return;
    }
    if (!window.confirm(`¿Eliminar la categoría "${categoria.titulo}"?`)) return;
    try {
      await eliminarCategoria(categoria.id);
      await cargar();
      setMensaje("Categoría eliminada.");
      setError("");
    } catch (errorEliminar) {
      setError(mensajeDeError(errorEliminar));
    }
  }

  return (
    <section>
      <p className="admin-eyebrow">Mantenedor</p>
      <div className="admin-toolbar">
        <div>
          <h1 className="admin-page-title">Categorías</h1>
          <p className="admin-muted">Organiza el catálogo por gremio. Solo se eliminan categorías vacías.</p>
        </div>
        <Link className="admin-button admin-button-primary" to="/admin/nueva-categoria">Nueva categoría</Link>
      </div>
      {mensaje && <p className="admin-form-success" role="status">{mensaje}</p>}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
      {cargando && <p className="admin-muted" role="status">Cargando categorías...</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Gremio</th><th>Categoría</th><th>Productos</th><th>Acciones</th></tr></thead>
          <tbody>
            {categorias.map((categoria) => (
              <tr key={categoria.id}>
                <td>{categoria.gremio}</td>
                <td>{editando === categoria.id ? (
                  <form className="admin-inline-form" onSubmit={guardarEdicion}>
                    <input aria-label="Nombre de categoría" maxLength={80} onChange={(event) => setNombre(event.target.value)} placeholder="Nombre de categoría" required value={nombre} />
                    <button className="admin-button admin-button-primary" type="submit">Guardar</button>
                    <button className="admin-button admin-button-secondary" onClick={() => setEditando(null)} type="button">Cancelar</button>
                  </form>
                ) : categoria.titulo}</td>
                <td>{categoria.productos}</td>
                
                <td className="admin-actions-cell">
                  {editando !== categoria.id && (
                    <button className="admin-btn-accion admin-btn-editar" onClick={() => iniciarEdicion(categoria)} type="button">
                      Editar
                    </button>
                  )}
                  <button className="admin-btn-accion admin-btn-eliminar" disabled={categoria.productos > 0} onClick={() => eliminar(categoria)} type="button">
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {!categorias.length && <tr><td className="admin-empty" colSpan="4">No hay categorías disponibles.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}