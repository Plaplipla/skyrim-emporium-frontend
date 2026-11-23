import { imagenCatalogo } from '../utils/imagenes';
import { obtenerPrecioConDescuento, esOferta } from '../utils/ofertas';

describe('Utilidades (imagenes y ofertas)', () => {
  // 9. Prueba de tu función imagenCatalogo (Reemplaza la de RUN)
  it('debe corregir la ruta de la imagen de Alquimia', () => {
    const rutaMal = 'assets/img/Alquimia/Ingredients/Abeja.png';
    const rutaEsperada = '/assets/img/Alquimia/Ingredientes/Abeja.png';
    expect(imagenCatalogo(rutaMal)).toBe(rutaEsperada);
  });

  it('resuelve ingredientes de la taberna y el rollo de papel a archivos existentes', () => {
    expect(imagenCatalogo('assets/img/Taberna/Ingredientes/Ajo.png'))
      .toBe('/assets/img/Alquimia/Ingredientes/Ajo.png');
    expect(imagenCatalogo('assets/img/Taberna/Ingredientes/Lavanda.png'))
      .toBe('/assets/img/Alquimia/Ingredientes/Lavanda.png');
    expect(imagenCatalogo('assets/img/Taberna/Ingredientes/Monton_sal.png'))
      .toBe('/assets/img/Alquimia/Ingredientes/Monton_sal.png');
    expect(imagenCatalogo('assets/img/Taberna/Ingredientes/Sales_fuego.png'))
      .toBe('/assets/img/Alquimia/Ingredientes/Sales_fuego.png');
    expect(imagenCatalogo('assets/img/Bienes_generales/Rollo_papel.png'))
      .toBe('/assets/img/Magia/Varios/Rollo_papel.png');
  });

  // 10. Prueba de tu función de ofertas
  it('debe aplicar el 20% de descuento a un producto en oferta', () => {
    const producto = { id: 'armadura-acero', price: 200, discountPercent: 20 };
    expect(obtenerPrecioConDescuento(producto)).toBe(160); // 200 - 20% = 160
    expect(esOferta(producto)).toBe(true);
  });

  it('no aplica descuento sin el porcentaje informado por la API', () => {
    const producto = { id: 'armadura-acero', price: 200, discountPercent: 0 };
    expect(obtenerPrecioConDescuento(producto)).toBe(200);
    expect(esOferta(producto)).toBe(false);
  });
});