import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { establecerAccessToken, renovarAccessToken } from "../servicios/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cerrarSesion = () => {
      setUser(null);
    };
    window.addEventListener("skyrim-session-expired", cerrarSesion);

    let desmontado = false;
    async function restaurarSesion() {
      try {
        await renovarAccessToken();
        const sesion = await api.get("/auth/me");
        if (!desmontado) setUser(sesion.data);
      } catch (error) {
        establecerAccessToken(null);
        if (error.response?.status !== 401) {
          console.error("No se pudo restaurar la sesión con la API.", error);
        }
      } finally {
        if (!desmontado) setLoading(false);
      }
    }

    restaurarSesion();
    return () => {
      desmontado = true;
      window.removeEventListener("skyrim-session-expired", cerrarSesion);
    };
  }, []);

  const login = async (correo, password) => {
    setLoading(true);
    try {
      const respuesta = await api.post("/auth/login", {
        correo: correo.trim(),
        contrasena: password,
      });
      establecerAccessToken(respuesta.data.accessToken);
      setUser(respuesta.data.usuario);
      return respuesta.data.usuario;
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      establecerAccessToken(null);
      setUser(null);
    }
  }, []);

  const actualizarSesion = useCallback((usuario) => setUser(usuario), []);

  return (
    <AuthContext.Provider value={{ user, login, logout, actualizarSesion, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);