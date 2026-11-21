import { act, renderHook } from '@testing-library/react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import api from '../servicios/api';

vi.mock('../servicios/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('AuthContext', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('inicia sesion con credenciales validas y persiste la sesion', async () => {
    api.post.mockResolvedValue({
      data: {
        token: 'jwt-de-prueba',
        usuario: {
          run: '12345678-9',
          nombre: 'Valeria',
          apellidos: 'Rodriguez',
          correo: 'vale.rodrigueza@duoc.cl',
          tipo: 'Administrador',
        },
      },
    });
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    await act(async () => {
      expect(await result.current.login('VALE.RODRIGUEZA@DUOC.CL', '1234567')).toBe(true);
    });

    expect(result.current.user?.tipo).toBe('Administrador');
    expect(sessionStorage.getItem('skyrimToken')).toBe('jwt-de-prueba');
    expect(JSON.parse(sessionStorage.getItem('skyrimSesion')).correo).toBe('vale.rodrigueza@duoc.cl');
  });

  it('rechaza credenciales incorrectas sin crear una sesion', async () => {
    api.post.mockRejectedValue({ response: { status: 401, data: { mensaje: 'Credenciales invalidas.' } } });
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    await act(async () => {
      await expect(result.current.login('ejemplo@gmail.com', 'incorrecta')).rejects.toEqual({
        response: { status: 401, data: { mensaje: 'Credenciales invalidas.' } },
      });
    });

    expect(result.current.user).toBeNull();
  });

  it('actualiza y elimina la sesion del usuario', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    act(() => {
      result.current.actualizarSesion({
        run: '12345678-9',
        nombre: 'Valeria',
        apellidos: 'Rodriguez',
        correo: 'vale.rodrigueza@duoc.cl',
        tipo: 'Administrador',
      });
    });
    expect(result.current.user.nombre).toBe('Valeria');

    act(() => result.current.logout());

    expect(result.current.user).toBeNull();
    expect(sessionStorage.getItem('skyrimSesion')).toBeNull();
  });
});
