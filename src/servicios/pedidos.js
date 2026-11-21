import api from "./api.js";

export async function enviarPedido(carrito) {
  const solicitud = {
    lineas: carrito.map((linea) => ({
      productoId: linea.id,
      cantidad: linea.qty ?? linea.cantidad,
      gremio: linea.gremio,
    })),
  };
  const respuesta = await api.post("/pedidos", solicitud);
  return respuesta.data;
}
