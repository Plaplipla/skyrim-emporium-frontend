import { act, renderHook } from '@testing-library/react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import api from '../servicios/api';

vi.mock('../servicios/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
  establecerAccessToken: vi.fn(),
  renovarAccessToken: vi.fn().mockRejectedValue({ response: { status: 401 } }),
}));
import { establecerAccessToken, renovarAccessToken } from '../servicios/api';

describe('AuthContext', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('inicia sesion con el contrato real y mantiene el token en memoria', async () => {
    api.post.mockResolvedValue({
      data: {
        accessToken: 'jwt-de-prueba',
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
      expect(await result.current.login('VALE.RODRIGUEZA@DUOC.CL', '1234567')).toMatchObject({
        tipo: 'Administrador',
      });
    });

    expect(result.current.user?.tipo).toBe('Administrador');
    expect(renovarAccessToken).toHaveBeenCalled();
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      correo: 'VALE.RODRIGUEZA@DUOC.CL',
      contrasena: '1234567',
    });
    expect(establecerAccessToken).toHaveBeenCalledWith('jwt-de-prueba');
    expect(sessionStorage.getItem('skyrimToken')).toBeNull();
    expect(sessionStorage.getItem('skyrimSesion')).toBeNull();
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

  it('actualiza y elimina la sesion del usuario', async () => {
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

    api.post.mockResolvedValue({});
    await act(async () => result.current.logout());

    expect(result.current.user).toBeNull();
    expect(api.post).toHaveBeenCalledWith('/auth/logout');
    expect(establecerAccessToken).toHaveBeenCalledWith(null);
  });
});
