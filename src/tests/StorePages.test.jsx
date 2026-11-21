import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import HomePage from '../pages/HomePage';
import GremioPage from '../pages/GremioPage';

vi.mock('../components/catalog/ProductCard.jsx', () => ({
  default: ({ producto, onVerDetalle }) => (
    <article>
      <span>{producto.name}</span>
      {onVerDetalle && <button onClick={onVerDetalle}>Ver detalle</button>}
    </article>
  ),
}));

vi.mock('../components/catalog/ProductModal.jsx', () => ({
  default: ({ producto, onClose }) => (
    <div role="dialog">
      <span>{producto.name}</span>
      <button onClick={onClose}>Cerrar</button>
    </div>
  ),
}));

vi.mock('../servicios/productos', () => ({
  listarProductos: vi.fn(async () => []),
}));

describe('Paginas de tienda', () => {
  it('muestra las ofertas destacadas y las direcciones en inicio', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /gremios y mercaderes/i })).toBeInTheDocument();
    expect(screen.getByText('Ofertas destacados')).toBeInTheDocument();
    expect(screen.getByText('Whiterun')).toBeInTheDocument();
  });

  it('filtra productos por texto en la pagina de gremio', async () => {
    render(
      <MemoryRouter initialEntries={['/gremios/adrianne-herreria']}>
        <Routes>
          <Route path="/gremios/:slug" element={<GremioPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText('Buscar producto...')).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Buscar producto...'), { target: { value: 'nombre-imposible' } });
    await waitFor(() => expect(screen.getByText('No se encontraron productos.')).toBeInTheDocument());
  });

  it('muestra el mensaje de gremio inexistente', () => {
    render(
      <MemoryRouter initialEntries={['/gremios/no-existe']}>
        <Routes>
          <Route path="/gremios/:slug" element={<GremioPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Gremio no encontrado')).toBeInTheDocument();
  });
});
