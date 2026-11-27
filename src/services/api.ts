import { leerSesion } from "./sesion";

/** URL base de la API REST (Spring Boot). Configurable con VITE_API_URL. */
export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8080/api";

/** Error con el código HTTP y el detalle por campo que devuelve el backend. */
export class ApiError extends Error {
  status: number;
  errores?: Record<string, string>;
  constructor(status: number, mensaje: string, errores?: Record<string, string>) {
    super(mensaje);
    this.name = "ApiError";
    this.status = status;
    this.errores = errores;
  }
}

type Manejador401 = () => void;
let alExpirarSesion: Manejador401 | null = null;

/** AuthContext registra aquí qué hacer cuando el backend responde 401 con un token enviado. */
export function registrarManejador401(fn: Manejador401 | null): void {
  alExpirarSesion = fn;
}

interface Opciones {
  metodo?: "GET" | "POST" | "PUT" | "DELETE";
  cuerpo?: unknown;
  /** Si es true, adjunta "Authorization: Bearer <token>" cuando hay sesión. */
  auth?: boolean;
}

/** Cliente HTTP único del frontend: JSON in/out, token JWT en el header y errores tipados. */
export async function peticion<T>(ruta: string, { metodo = "GET", cuerpo, auth = false }: Opciones = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";

  const sesion = auth ? leerSesion() : null;
  if (sesion) headers.Authorization = `Bearer ${sesion.token}`;

  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ApiError(0, "No se pudo conectar con el servidor. Verifica que el backend esté encendido.");
  }

  if (respuesta.status === 204) return undefined as T;

  let datos: unknown = null;
  try {
    datos = await respuesta.json();
  } catch {
    /* respuesta sin cuerpo JSON */
  }

  if (!respuesta.ok) {
    const d = (datos ?? {}) as { mensaje?: string; errores?: Record<string, string> };
    if (respuesta.status === 401 && sesion) alExpirarSesion?.(); // el token ya no sirve: cerrar sesión
    throw new ApiError(respuesta.status, d.mensaje ?? `Error ${respuesta.status}`, d.errores);
  }
  return datos as T;
}
