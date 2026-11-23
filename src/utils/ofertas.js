export const obtenerPrecioConDescuento = (producto) => {
  const descuento = Number(producto.discountPercent ?? 0);
  return Math.round(producto.price * (1 - descuento / 100));
};

export const esOferta = (producto) => Number(producto.discountPercent ?? 0) > 0;