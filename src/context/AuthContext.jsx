import { createContext, useContext, useEffect, useState } from "react";
import api from "../servicios/api";

const AuthContext = createContext();
const AUTH_KEY = "skyrimSesion";

function leerSesion() {
  try {
    const saved = sessionStorage.getItem(AUTH_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("No se pudo recuperar la sesión guardada.", error);
    sessionStorage.removeItem(AUTH_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(leerSesion);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const cerrarSesion = () => {
      setUser(null);
      sessionStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem("skyrimToken");
    };
    window.addEventListener("skyrim-session-expired", cerrarSesion);
    return () => window.removeEventListener("skyrim-session-expired", cerrarSesion);
  }, []);

  const login = async (correo, password) => {
    setLoading(true);
    try {
      const respuesta = await api.post("/auth/login", {
        correo,
        email: correo,
        contrasena: password,
        password,
      });
      const datos = respuesta.data;
      const token = datos.token ?? datos.accessToken ?? datos.jwt;
      if (!token) throw new Error("La API no devolvió un token.");

      const usuarioApi = datos.usuario ?? datos.user ?? datos;
      const tipo = usuarioApi.tipo ?? usuarioApi.role ?? usuarioApi.rol ?? "Cliente";
      const sessionUser = {
        run: usuarioApi.run ?? usuarioApi.id ?? "",
        nombre: usuarioApi.nombre ?? usuarioApi.name ?? "",
        apellidos: usuarioApi.apellidos ?? usuarioApi.lastName ?? "",
        correo: usuarioApi.correo ?? usuarioApi.email ?? correo,
        tipo: String(tipo).replace("ROLE_", ""),
      };
      sessionStorage.setItem("skyrimToken", token);
      sessionStorage.setItem(AUTH_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return true;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem("skyrimToken");
  };

  const actualizarSesion = (usuario) => {
    const sessionUser = {
      run: usuario.run,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      correo: usuario.correo,
      tipo: usuario.tipo,
    };
    setUser(sessionUser);
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(sessionUser));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, actualizarSesion, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);