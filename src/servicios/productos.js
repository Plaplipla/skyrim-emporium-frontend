import api from "./api.js";

export function normalizarProducto(producto) {
  if (!producto) return producto;
  return {
    ...producto,
    id: producto.id ?? producto.codigo,
    codigo: producto.codigo ?? producto.code ?? producto.id,
    name: producto.name ?? producto.nombre,
    nombre: producto.nombre ?? producto.name,
    description: producto.description ?? producto.descripcion ?? "",
    descripcion: producto.descripcion ?? producto.description ?? "",
    price: Number(producto.price ?? producto.precio ?? 0),
    precio: Number(producto.precio ?? producto.price ?? 0),
    discountPercent: Number(producto.discountPercent ?? producto.descuentoPorcentaje ?? 0),
    stock: Number(producto.stock ?? 0),
    stockCritico: Number(producto.stockCritico ?? producto.stock_critico ?? 0),
    gremio: producto.gremio ?? producto.guild ?? "",
    categoriaSeccion: producto.categoriaSeccion ?? producto.categoria ?? producto.category ?? "",
    categoria: producto.categoriaSeccion ?? producto.categoria ?? producto.category ?? "",
    image: producto.image ?? producto.imagen ?? "",
  };
}

export async function listarProductos(opciones = {}) {
  const categoria = typeof opciones === "string" ? opciones : opciones.categoria;
  const gremio = typeof opciones === "object" ? opciones.gremio : undefined;
  const respuesta = await api.get("/productos", {
    params: {
      categoria: categoria || undefined,
      gremio: gremio || undefined,
    },
  });
  const datos = Array.isArray(respuesta.data) ? respuesta.data : respuesta.data?.content ?? [];
  return datos.map(normalizarProducto);
}

export async function obtenerProducto(id) {
  const respuesta = await api.get(`/productos/${id}`);
  return normalizarProducto(respuesta.data);
}

export async function crearProducto(producto) {
  const respuesta = await api.post("/productos", producto);
  return normalizarProducto(respuesta.data);
}

export async function actualizarProducto(id, producto) {
  const respuesta = await api.put(`/productos/${id}`, producto);
  return normalizarProducto(respuesta.data);
}

export async function eliminarProducto(id) {
  await api.delete(`/productos/${id}`);
}
