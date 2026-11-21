import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import AdminHomePage from '../pages/admin/AdminHomePage';
import ProductosAdminPage from '../pages/admin/ProductosAdminPage';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../servicios/productos', () => ({
  listarProductos: vi.fn(async () => [{
    id: 'espada',
    codigo: 'ESP-001',
    name: 'Espada',
    price: 100,
    stock: 5,
    stockCritico: 2,
    gremio: 'herreria',
    categoria: 'Espadas',
  }]),
  eliminarProducto: vi.fn(async () => undefined),
}));

describe('Panel de administracion', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra las metricas principales del panel', () => {
    useAuth.mockReturnValue({
      user: { tipo: 'Administrador', nombre: 'Valeria' },
    });

    render(
      <MemoryRouter>
        <AdminHomePage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Inicio administrador' })).toBeInTheDocument();
    expect(screen.getAllByText('Productos').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Usuarios').length).toBeGreaterThan(0);
  });

  it('permite filtrar productos y ofrece acciones a un administrador', () => {
    useAuth.mockReturnValue({
      user: { tipo: 'Administrador', nombre: 'Valeria' },
    });

    render(
      <MemoryRouter>
        <ProductosAdminPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Productos' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Nuevo producto' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Gremio'), { target: { value: 'herreria' } });
    expect(screen.getByLabelText('Tipo de producto')).toBeInTheDocument();
  });

  it('bloquea el acceso a rutas administrativas para un cliente', () => {
    useAuth.mockReturnValue({ user: { tipo: 'Cliente' } });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={['Administrador', 'Vendedor']} />}>
            <Route path="/admin" element={<h1>Zona administrativa</h1>} />
          </Route>
          <Route path="/" element={<h1>Tienda</h1>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Tienda' })).toBeInTheDocument();
  });

  it('no permite editar productos a un vendedor', async () => {
    useAuth.mockReturnValue({
      user: { tipo: 'Vendedor', nombre: 'Vendedor' },
    });

    render(
      <MemoryRouter>
        <ProductosAdminPage />
      </MemoryRouter>
    );

    expect(screen.queryByRole('link', { name: 'Nuevo producto' })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByText('Solo lectura').length).toBeGreaterThan(0));
  });
});
