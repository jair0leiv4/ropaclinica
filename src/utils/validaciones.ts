/** Reglas de validación del formulario de pedido (funciones puras, fáciles de testear). */

export interface DatosPedido {
  nombre: string;
  correo: string;
  direccion: string;
}

export type ErroresPedido = Partial<Record<keyof DatosPedido, string>>;

const CORREO_PERMITIDO = /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i;

const ETIQUETAS: Record<keyof DatosPedido, string> = {
  nombre: "nombre completo",
  correo: "correo",
  direccion: "dirección de despacho",
};
const MAXIMOS: Record<keyof DatosPedido, number> = { nombre: 100, correo: 100, direccion: 300 };

export function validarCampo(campo: keyof DatosPedido, valor: string): string {
  const v = valor.trim();
  if (!v) return `El campo ${ETIQUETAS[campo]} es obligatorio.`;
  if (v.length > MAXIMOS[campo]) return `Máximo ${MAXIMOS[campo]} caracteres (llevas ${v.length}).`;
  if (campo === "nombre" && v.length < 3) return "El nombre debe tener al menos 3 caracteres.";
  if (campo === "correo" && !CORREO_PERMITIDO.test(v))
    return "Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.";
  if (campo === "direccion" && v.length < 5) return "Escribe una dirección más completa.";
  return "";
}

export function validarPedido(datos: DatosPedido): ErroresPedido {
  const errores: ErroresPedido = {};
  (Object.keys(datos) as (keyof DatosPedido)[]).forEach((campo) => {
    const msg = validarCampo(campo, datos[campo]);
    if (msg) errores[campo] = msg;
  });
  return errores;
}

/* ───────────── Cuenta de usuario (login / registro) ───────────── */

export type CampoCuenta = "nombre" | "correo" | "password";
export type ModoCuenta = "login" | "registro";

/** En el login sólo se exige que los campos no estén vacíos; el backend decide si las credenciales son correctas. */
export function validarCuenta(campo: CampoCuenta, valor: string, modo: ModoCuenta): string {
  const v = campo === "password" ? valor : valor.trim();
  if (!v) {
    if (campo === "password") return "La contraseña es obligatoria.";
    return `El campo ${campo === "nombre" ? "nombre completo" : "correo"} es obligatorio.`;
  }
  if (modo === "login") return "";
  if (campo === "nombre") {
    if (v.length < 3) return "El nombre debe tener al menos 3 caracteres.";
    if (v.length > 100) return `Máximo 100 caracteres (llevas ${v.length}).`;
  }
  if (campo === "correo" && !CORREO_PERMITIDO.test(v)) return "Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.";
  if (campo === "password") {
    if (v.length < 6) return "La contraseña debe tener al menos 6 caracteres.";
    if (v.length > 72) return "La contraseña admite máximo 72 caracteres.";
  }
  return "";
}

/* ───────────── Producto (formulario del administrador) ───────────── */

export interface DatosProducto {
  nombre: string;
  precio: string;
  stock: string;
  categoria: string;
  descripcion: string;
  imagen: string;
}

export type ErroresProducto = Partial<Record<keyof DatosProducto, string>>;

export function validarProducto(d: DatosProducto): ErroresProducto {
  const e: ErroresProducto = {};
  if (!d.nombre.trim()) e.nombre = "El nombre es obligatorio.";
  else if (d.nombre.trim().length > 120) e.nombre = "Máximo 120 caracteres.";
  const precio = Number(d.precio);
  if (d.precio.trim() === "" || !Number.isInteger(precio) || precio < 1) e.precio = "El precio debe ser un entero mayor a 0.";
  const stock = Number(d.stock);
  if (d.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) e.stock = "El stock debe ser un entero mayor o igual a 0.";
  if (d.categoria !== "Adulto" && d.categoria !== "Pediátrico") e.categoria = "Elige una categoría.";
  if (!d.descripcion.trim()) e.descripcion = "La descripción es obligatoria.";
  else if (d.descripcion.trim().length > 500) e.descripcion = "Máximo 500 caracteres.";
  if (!d.imagen) e.imagen = "Elige una imagen.";
  return e;
}
