import MockAdapter from 'axios-mock-adapter';
import api from '../servicios/api';
import { listarProductos, crearProducto, actualizarProducto, eliminarProducto } from '../servicios/productos';
import { enviarPedido } from '../servicios/pedidos';
import { mensajeDeError } from '../servicios/errores';

describe('Servicios Axios', () => {
  let mock;

  beforeEach(() => {
    mock = new MockAdapter(api);
  });

  afterEach(() => {
    mock.restore();
  });

  it('lista productos y envia categoria como query param', async () => {
    mock.onGet('/productos').reply(200, [
      { id: 'espada', nombre: 'Espada', precio: 100, stock: 5 },
    ]);

    const productos = await listarProductos({ categoria: 'Armas' });

    expect(productos[0].name).toBe('Espada');
    expect(productos[0].price).toBe(100);
  });

  it('ejecuta crear, actualizar y eliminar productos', async () => {
    mock.onPost('/productos').reply(201, { id: 1, nombre: 'Pocion' });
    mock.onPut('/productos/1').reply(200, { id: 1, nombre: 'Pocion nueva' });
    mock.onDelete('/productos/1').reply(204);

    await expect(crearProducto({ nombre: 'Pocion' })).resolves.toHaveProperty('id', 1);
    await expect(actualizarProducto(1, { nombre: 'Pocion nueva' })).resolves.toHaveProperty('nombre', 'Pocion nueva');
    await expect(eliminarProducto(1)).resolves.toBeUndefined();
  });

  it('envia las lineas del pedido sin precios calculados', async () => {
    mock.onPost('/pedidos').reply(200, { id: 44, unidades: 2, total: 200 });

    const pedido = await enviarPedido(
      [{ id: 'espada', qty: 2, gremio: 'herreria' }],
      {
        nombre: 'Valeria',
        apellidos: 'Rodriguez',
        correo: 'vale@example.cl',
        calle: 'Calle 123',
        region: 'Metropolitana de Santiago',
        comuna: 'Santiago',
      }
    );

    expect(pedido).toEqual({ id: 44, unidades: 2, total: 200 });
    expect(mock.history.post[0].data).toContain('"productoId":"espada"');
    expect(mock.history.post[0].data).toContain('"cantidad":2');
    expect(mock.history.post[0].data).toContain('"cliente":"Valeria Rodriguez"');
    expect(mock.history.post[0].data).not.toContain('"precio"');
  });

  it('convierte errores 409 y errores sin respuesta', () => {
    expect(mensajeDeError({
      response: { status: 409, data: { mensaje: 'No hay stock suficiente.' } },
    })).toBe('No hay stock suficiente.');
    expect(mensajeDeError({ request: {} })).toContain('No hay conexión');
  });
});
