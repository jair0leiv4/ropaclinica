import type { Sesion } from "../types/Api";

const CLAVE = "sesion";

/** Lee la sesión guardada (sobrevive a recargas de página). Devuelve null si no hay o ya venció. */
export function leerSesion(): Sesion | null {
  try {
    const raw = localStorage.getItem(CLAVE);
    if (!raw) return null;
    const s = JSON.parse(raw) as Sesion;
    if (!s.token || typeof s.expiraEn !== "number" || s.expiraEn <= Date.now()) {
      borrarSesion();
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export function guardarSesion(s: Sesion): void {
  localStorage.setItem(CLAVE, JSON.stringify(s));
}

export function borrarSesion(): void {
  localStorage.removeItem(CLAVE);
}
