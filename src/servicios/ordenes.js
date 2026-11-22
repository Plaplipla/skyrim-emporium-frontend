import api from "./api.js";

export async function listarOrdenes() {
  const respuesta = await api.get("/pedidos");
  return respuesta.data;
}

export async function obtenerOrden(id) {
  const respuesta = await api.get(`/pedidos/${encodeURIComponent(id)}`);
  return respuesta.data;
}

export async function obtenerResumenAdmin() {
  const respuesta = await api.get("/admin/resumen");
  return respuesta.data;
}

export async function obtenerReportesAdmin() {
  const respuesta = await api.get("/admin/reportes");
  return respuesta.data;
}

export async function listarStockCritico() {
  const respuesta = await api.get("/productos/stock-critico");
  return respuesta.data;
}
