import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import LoginPage from '../pages/LoginPage';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}));

describe('LoginPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('muestra un error si se envia el formulario incompleto', () => {
    useAuth.mockReturnValue({ user: null, login: vi.fn() });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /entrar a skyrim/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa tu correo');
  });

  it('muestra un error cuando las credenciales son invalidas', async () => {
    const login = vi.fn(() => false);
    useAuth.mockReturnValue({ user: null, login });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'cliente@skyrim.cl' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: /entrar a skyrim/i }));

    expect(login).toHaveBeenCalledWith('cliente@skyrim.cl', '1234');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('no son correctos'));
  });

  it('redirige al inicio administrador despues de iniciar sesion', async () => {
    const login = vi.fn(() => true);
    useAuth.mockReturnValue({ user: null, login });
    sessionStorage.setItem('skyrimSesion', JSON.stringify({ tipo: 'Administrador' }));

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/inicio" element={<h1>Inicio administrador</h1>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'vale.rodrigueza@duoc.cl' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: '1234567' } });
    fireEvent.click(screen.getByRole('button', { name: /entrar a skyrim/i }));

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Inicio administrador' })).toBeInTheDocument());
  });
});
