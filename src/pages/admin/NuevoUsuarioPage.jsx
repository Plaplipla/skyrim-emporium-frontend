import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { regionesChile } from "../../data/datos-usuarios.js";
import { actualizarUsuario, crearUsuario, obtenerUsuario } from "../../servicios/usuarios";
import { mensajeDeError } from "../../servicios/errores";

function validarRun(run) {
  const valor = run.toUpperCase();
  if (!/^\d{7,8}[0-9K]$/.test(valor)) return false;
  const cuerpo = valor.slice(0, -1);
  let suma = 0;
  let multiplicador = 2;
  for (let index = cuerpo.length - 1; index >= 0; index -= 1) {
    suma += Number(cuerpo[index]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const digito = 11 - (suma % 11);
  const verificador = digito === 11 ? "0" : digito === 10 ? "K" : String(digito);
  return valor.at(-1) === verificador;
}

function crearFormulario(usuario) {
  return {
    run: usuario?.run || "",
    nombre: usuario?.nombre || "",
    apellidos: usuario?.apellidos || "",
    correo: usuario?.correo || "",
    contrasena: usuario?.contrasena || "",
    fechaNacimiento: usuario?.fechaNacimiento || "",
    tipo: usuario?.tipo || "Cliente",
    region: usuario?.region || "",
    comuna: usuario?.comuna || "",
    direccion: usuario?.direccion || "",
  };
}

export default function NuevoUsuarioPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const runOriginal = searchParams.get("run");
  const [usuarioOriginal, setUsuarioOriginal] = useState(null);
  const [form, setForm] = useState(() => crearFormulario(null));
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(Boolean(runOriginal));

  useEffect(() => {
    if (!runOriginal) return;
    let ignorar = false;
    obtenerUsuario(runOriginal)
      .then((usuario) => {
        if (!ignorar) {
          setUsuarioOriginal(usuario);
          setForm(crearFormulario(usuario));
        }
      })
      .catch((errorCarga) => { if (!ignorar) setError(mensajeDeError(errorCarga)); })
      .finally(() => { if (!ignorar) setCargando(false); });
    return () => { ignorar = true; };
  }, [runOriginal]);

  function actualizarCampo(event) {
    const { name, value } = event.target;
    setForm((actual) => ({ ...actual, [name]: value, ...(name === "region" ? { comuna: "" } : {}) }));
  }

  async function guardar(event) {
    event.preventDefault();
    const run = form.run.trim().toUpperCase();
    const correo = form.correo.trim().toLowerCase();
    const camposValidos =
      (usuarioOriginal || validarRun(run)) &&
      form.nombre.trim().length > 0 && form.nombre.trim().length <= 50 &&
      form.apellidos.trim().length > 0 && form.apellidos.trim().length <= 100 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) &&
      (usuarioOriginal ? !form.contrasena || form.contrasena.length >= 4 : form.contrasena.length >= 4) &&
      form.contrasena.length <= 72 &&
      Boolean(form.tipo) &&
      (usuarioOriginal && !usuarioOriginal.region && !usuarioOriginal.comuna && !usuarioOriginal.direccion
        ? true
        : Boolean(form.region) && Boolean(form.comuna) &&
          form.direccion.trim().length > 0 && form.direccion.trim().length <= 300);

    if (!camposValidos) {
      setError("Completa los campos requeridos con datos válidos. El RUN debe ser válido y sin puntos ni guion.");
      return;
    }

    if (cargando) return <p className="admin-muted" role="status">Cargando usuario...</p>;

    const usuario = {
      ...form,
      run: usuarioOriginal ? usuarioOriginal.run : run,
      nombre: form.nombre.trim(),
      apellidos: form.apellidos.trim(),
      correo,
      direccion: form.direccion.trim(),
      contrasena: form.contrasena || null,
    };
    setGuardando(true);
    setError("");
    try {
      if (usuarioOriginal) await actualizarUsuario(runOriginal, usuario);
      else await crearUsuario(usuario);
      navigate("/admin/usuarios", { replace: true });
    } catch (errorGuardar) {
      setError(mensajeDeError(errorGuardar));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section>
      <Link className="admin-back-link" to="/admin/usuarios">← Volver a usuarios</Link>
      <div className="admin-form-card">
        <p className="admin-eyebrow">Mantenedor</p>
        <h1 className="admin-page-title">{usuarioOriginal ? "Editar usuario" : "Nuevo usuario"}</h1>
        <form onSubmit={guardar}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="user-run">RUN</label>
              <input autoComplete="off" id="user-run" maxLength={9} minLength={8} name="run" onChange={actualizarCampo} placeholder="Ej.: 123456785 (sin puntos ni guion)" readOnly={Boolean(usuarioOriginal)} required value={form.run} />
            </div>
            <div className="admin-field">
              <label htmlFor="user-name">Nombre</label>
              <input id="user-name" maxLength={50} name="nombre" onChange={actualizarCampo} placeholder="Ej.: Valeria" required value={form.nombre} />
            </div>
            <div className="admin-field">
              <label htmlFor="user-last-name">Apellidos</label>
              <input id="user-last-name" maxLength={100} name="apellidos" onChange={actualizarCampo} placeholder="Ej.: Rodríguez" required value={form.apellidos} />
            </div>
            <div className="admin-field">
              <label htmlFor="user-email">Correo</label>
              <input autoComplete="email" id="user-email" maxLength={100} name="correo" onChange={actualizarCampo} placeholder="correo@example.com" required type="email" value={form.correo} />
            </div>
            <div className="admin-field">
              <label htmlFor="user-password">Contraseña</label>
              <input autoComplete="new-password" id="user-password" maxLength={72} minLength={4} name="contrasena" onChange={actualizarCampo} placeholder={usuarioOriginal ? "Dejar vacío para mantenerla" : "Mínimo 4 caracteres"} required={!usuarioOriginal} type="password" value={form.contrasena} />
            </div>
            <div className="admin-field">
              <label htmlFor="user-birth-date">Fecha de nacimiento</label>
              <input id="user-birth-date" name="fechaNacimiento" onChange={actualizarCampo} type="date" value={form.fechaNacimiento} />
            </div>
            <div className="admin-field">
              <label htmlFor="user-type">Tipo de usuario</label>
              <select id="user-type" name="tipo" onChange={actualizarCampo} value={form.tipo}>
                <option>Administrador</option><option>Cliente</option><option>Vendedor</option>
              </select>
            </div>
            <div className="admin-field">
              <label htmlFor="user-region">Región</label>
              <select id="user-region" name="region" onChange={actualizarCampo} required={!usuarioOriginal} value={form.region}>
                <option value="">Selecciona una región</option>
                {Object.keys(regionesChile).map((region) => <option key={region}>{region}</option>)}
              </select>
            </div>
            <div className="admin-field">
              <label htmlFor="user-comuna">Comuna</label>
              <select disabled={!form.region} id="user-comuna" name="comuna" onChange={actualizarCampo} required={!usuarioOriginal} value={form.comuna}>
                <option value="">Selecciona una comuna</option>
                {(regionesChile[form.region] || []).map((comuna) => <option key={comuna}>{comuna}</option>)}
              </select>
            </div>
            <div className="admin-field admin-field-wide">
              <label htmlFor="user-address">Dirección</label>
              <textarea id="user-address" maxLength={300} name="direccion" onChange={actualizarCampo} placeholder="Ej.: Avenida Skyrim 123" required={!usuarioOriginal} value={form.direccion} />
            </div>
          </div>
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <div className="admin-form-actions">
            <Link className="admin-button admin-button-danger" to="/admin/usuarios">Cancelar</Link>
            <button className="admin-button admin-button-primary" disabled={guardando} type="submit">
              {guardando ? "Guardando..." : usuarioOriginal ? "Actualizar usuario" : "Guardar usuario"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
