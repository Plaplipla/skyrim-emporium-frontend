import api from "./api.js";

export async function enviarPedido(carrito, datosDespacho) {
  const solicitud = {
    lineas: carrito.map((linea) => ({
      productoId: linea.id,
      cantidad: linea.qty ?? linea.cantidad,
      gremio: linea.gremio,
    })),
    cliente: `${datosDespacho.nombre} ${datosDespacho.apellidos}`.trim(),
    correo: datosDespacho.correo,
    calle: datosDespacho.calle,
    departamento: datosDespacho.departamento || null,
    region: datosDespacho.region,
    comuna: datosDespacho.comuna,
    indicaciones: datosDespacho.indicaciones || null,
  };
  const respuesta = await api.post("/pedidos", solicitud);
  return respuesta.data;
}
