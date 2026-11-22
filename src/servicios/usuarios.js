import api from "./api.js";

export async function listarUsuarios() {
  const respuesta = await api.get("/usuarios");
  return respuesta.data;
}

export async function obtenerUsuario(run) {
  const respuesta = await api.get(`/usuarios/${encodeURIComponent(run)}`);
  return respuesta.data;
}

export async function crearUsuario(usuario) {
  const respuesta = await api.post("/usuarios", usuario);
  return respuesta.data;
}

export async function actualizarUsuario(run, usuario) {
  const respuesta = await api.put(`/usuarios/${encodeURIComponent(run)}`, usuario);
  return respuesta.data;
}

export async function eliminarUsuario(run) {
  await api.delete(`/usuarios/${encodeURIComponent(run)}`);
}

export async function actualizarPerfil(perfil) {
  const respuesta = await api.put("/usuarios/me", perfil);
  return respuesta.data;
}

export async function obtenerHistorial(run) {
  const respuesta = await api.get(`/pedidos/usuario/${encodeURIComponent(run)}`);
  return respuesta.data;
}
