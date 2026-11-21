import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import BlogsPage from '../pages/BlogsPage';
import NosotrosPage from '../pages/NosotrosPage';
import ContactoPage from '../pages/ContactoPage';
import RegistroPage from '../pages/RegistroPage';
import PagoExitosoPage from '../pages/PagoExitosoPage';
import PagoErrorPage from '../pages/PagoErrorPage';
import CarritoPage from '../pages/CarritoPage';
import { CartProvider } from '../context/CartContext';
import { AuthProvider } from '../context/AuthContext';
import OrdenesAdminPage from '../pages/admin/OrdenesAdminPage';
import CategoriasAdminPage from '../pages/admin/CategoriasAdminPage';

describe('Cobertura de paginas adicionales', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renderiza las paginas informativas', () => {
    const { rerender } = render(<MemoryRouter><BlogsPage /></MemoryRouter>);
    expect(document.querySelector('main, section, div')).toBeInTheDocument();

    rerender(<MemoryRouter><NosotrosPage /></MemoryRouter>);
    expect(document.querySelector('main, section, div')).toBeInTheDocument();

    rerender(<MemoryRouter><ContactoPage /></MemoryRouter>);
    expect(document.querySelector('main, section, div')).toBeInTheDocument();
  });

  it('valida un registro incompleto', () => {
    render(
      <MemoryRouter>
        <RegistroPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Revisa los datos');
  });

  it('muestra las paginas de resultado de pago', () => {
    const { rerender } = render(<MemoryRouter><PagoExitosoPage /></MemoryRouter>);
    expect(document.querySelector('main, section, div')).toBeInTheDocument();

    rerender(<MemoryRouter><PagoErrorPage /></MemoryRouter>);
    expect(document.querySelector('main, section, div')).toBeInTheDocument();
  });

  it('renderiza el carrito cuando no tiene productos', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <CartProvider>
            <CarritoPage />
          </CartProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/tu bolsa está vacía/i)).toBeInTheDocument();
  });

  it('muestra estados vacios de ordenes y categorias', () => {
    const { rerender } = render(
      <MemoryRouter>
        <OrdenesAdminPage />
      </MemoryRouter>
    );
    expect(screen.getByText('No hay órdenes registradas.')).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <CategoriasAdminPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Categorías' })).toBeInTheDocument();
  });
});
