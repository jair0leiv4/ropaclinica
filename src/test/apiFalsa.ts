import { vi } from "vitest";
import type { PedidoRespuesta, Rol, Sesion } from "../types/Api";

/** Producto tal como lo entrega el backend (imagen = clave). */
export interface ProductoApiFalso {
  id: number; nombre: string; precio: number; categoria: string; stock: number; descripcion: string; imagen: string;
}

export const CATALOGO: ProductoApiFalso[] = [
  { id: 1, nombre: "Sábana clínica con elástico", precio: 9990, categoria: "Adulto", stock: 40, descripcion: "d", imagen: "sabana-elastico-adulto" },
  { id: 2, nombre: "Sábana clínica lisa", precio: 7990, categoria: "Adulto", stock: 45, descripcion: "d", imagen: "sabana-lisa-adulto" },
  { id: 3, nombre: "Cobertor hospitalario", precio: 15990, categoria: "Adulto", stock: 20, descripcion: "d", imagen: "cobertor-adulto" },
  { id: 4, nombre: "Cubrecama hospitalario", precio: 13990, categoria: "Adulto", stock: 18, descripcion: "d", imagen: "cubrecama-adulto" },
  { id: 5, nombre: "Camisa de paciente", precio: 8990, categoria: "Adulto", stock: 35, descripcion: "d", imagen: "camisa-adulto" },
  { id: 6, nombre: "Sábana clínica con elástico pediátrica", precio: 7990, categoria: "Pediátrico", stock: 30, descripcion: "d", imagen: "sabana-elastico-pediatrico" },
  { id: 7, nombre: "Sábana clínica lisa pediátrica", precio: 6490, categoria: "Pediátrico", stock: 30, descripcion: "d", imagen: "sabana-lisa-pediatrico" },
  { id: 8, nombre: "Cobertor hospitalario pediátrico", precio: 12990, categoria: "Pediátrico", stock: 16, descripcion: "d", imagen: "cobertor-pediatrico" },
  { id: 9, nombre: "Cubrecama hospitalario pediátrico", precio: 10990, categoria: "Pediátrico", stock: 15, descripcion: "d", imagen: "cubrecama-pediatrico" },
  { id: 10, nombre: "Camisa de paciente pediátrica", precio: 6990, categoria: "Pediátrico", stock: 28, descripcion: "d", imagen: "camisa-pediatrico" },
];

export interface Llamada {
  metodo: string;
  ruta: string;
  cuerpo: unknown;
  autorizacion: string | null;
}

export interface ApiFalso {
  productos: ProductoApiFalso[];
  pedidos: PedidoRespuesta[];
  llamadas: Llamada[];
  /** Si se define, POST /pedidos responde con este error. */
  errorPedido: { status: number; mensaje: string } | null;
  /** Si es true, todas las peticiones fallan como si el backend estuviera apagado. */
  caida: boolean;
}

export const TOKENS: Record<Rol, string> = { ADMIN: "token-admin", CLIENTE: "token-cliente" };

export const sesionDe = (rol: Rol, expiraEn = Date.now() + 3_600_000): Sesion =>
  rol === "ADMIN"
    ? { token: TOKENS.ADMIN, id: 1, nombre: "Administrador", correo: "admin@duoc.cl", rol, expiraEn }
    : { token: TOKENS.CLIENTE, id: 2, nombre: "Cliente Demo", correo: "cliente@duoc.cl", rol, expiraEn };

/** Deja una sesión ya guardada, como si el usuario hubiera iniciado sesión antes de recargar la página. */
export const guardarSesionPrevia = (rol: Rol, expiraEn?: number) =>
  localStorage.setItem("sesion", JSON.stringify(sesionDe(rol, expiraEn)));

const json = (status: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });

/** Reemplaza fetch por un backend en memoria que imita los endpoints de la API Spring Boot. */
export function instalarApiFalsa(): ApiFalso {
  const api: ApiFalso = {
    productos: CATALOGO.map((p) => ({ ...p })),
    pedidos: [],
    llamadas: [],
    errorPedido: null,
    caida: false,
  };
  let siguienteProducto = 100;
  let siguientePedido = 1;

  const rolDe = (auth: string | null): Rol | null =>
    auth === `Bearer ${TOKENS.ADMIN}` ? "ADMIN" : auth === `Bearer ${TOKENS.CLIENTE}` ? "CLIENTE" : null;

  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (api.caida) throw new TypeError("Failed to fetch");
    const ruta = url.replace("http://localhost:8080/api", "");
    const metodo = init?.method ?? "GET";
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const autorizacion = headers.Authorization ?? null;
    const cuerpo = init?.body ? JSON.parse(init.body as string) : undefined;
    api.llamadas.push({ metodo, ruta, cuerpo, autorizacion });
    const rol = rolDe(autorizacion);

    // ---- Auth
    if (ruta === "/auth/login" && metodo === "POST") {
      const ok = (cuerpo.correo === "cliente@duoc.cl" && cuerpo.password === "Cliente123") ||
                 (cuerpo.correo === "admin@duoc.cl" && cuerpo.password === "Admin123");
      return ok ? json(200, sesionDe(cuerpo.correo === "admin@duoc.cl" ? "ADMIN" : "CLIENTE"))
                : json(401, { status: 401, mensaje: "Correo o contraseña incorrectos" });
    }
    if (ruta === "/auth/registro" && metodo === "POST") {
      if (cuerpo.correo === "cliente@duoc.cl") return json(409, { status: 409, mensaje: "Ya existe una cuenta con ese correo" });
      return json(201, { ...sesionDe("CLIENTE"), nombre: cuerpo.nombre, correo: cuerpo.correo });
    }
    if (ruta === "/auth/me") {
      return rol ? json(200, { id: 1, nombre: "x", correo: "x", rol }) : json(401, { status: 401, mensaje: "Debes iniciar sesión" });
    }

    // ---- Productos
    if (ruta === "/productos" && metodo === "GET") return json(200, api.productos);
    if (ruta === "/productos" && metodo === "POST") {
      if (!rol) return json(401, { status: 401, mensaje: "Debes iniciar sesión" });
      if (rol !== "ADMIN") return json(403, { status: 403, mensaje: "No tienes permisos" });
      const nuevo = { ...cuerpo, id: siguienteProducto++ };
      api.productos.push(nuevo);
      return json(201, nuevo);
    }
    const m = ruta.match(/^\/productos\/(\d+)$/);
    if (m && metodo === "PUT") {
      if (rol !== "ADMIN") return json(403, { status: 403, mensaje: "No tienes permisos" });
      const i = api.productos.findIndex((p) => p.id === Number(m[1]));
      api.productos[i] = { ...cuerpo, id: Number(m[1]) };
      return json(200, api.productos[i]);
    }
    if (m && metodo === "DELETE") {
      if (rol !== "ADMIN") return json(403, { status: 403, mensaje: "No tienes permisos" });
      api.productos = api.productos.filter((p) => p.id !== Number(m[1]));
      return new Response(null, { status: 204 });
    }

    // ---- Pedidos
    if (ruta === "/pedidos" && metodo === "POST") {
      if (!rol) return json(401, { status: 401, mensaje: "Debes iniciar sesión" });
      if (api.errorPedido) return json(api.errorPedido.status, { status: api.errorPedido.status, mensaje: api.errorPedido.mensaje });
      let subtotal = 0;
      const items = cuerpo.items.map((it: { productoId: number; cantidad: number }) => {
        const p = api.productos.find((x) => x.id === it.productoId)!;
        p.stock -= it.cantidad;
        subtotal += p.precio * it.cantidad;
        return { productoId: p.id, nombre: p.nombre, cantidad: it.cantidad, precioUnitario: p.precio };
      });
      const descuento = cuerpo.cupon ? Math.round(subtotal * 0.1) : 0;
      const s = sesionDe(rol);
      const pedido: PedidoRespuesta = {
        id: siguientePedido++, fecha: new Date().toISOString(), clienteNombre: s.nombre, clienteCorreo: s.correo,
        direccion: cuerpo.direccion, cupon: cuerpo.cupon ?? null, subtotal, descuento, total: subtotal - descuento, items,
      };
      api.pedidos.push(pedido);
      return json(201, pedido);
    }
    if (ruta === "/pedidos/mis-pedidos") {
      if (!rol) return json(401, { status: 401, mensaje: "Debes iniciar sesión" });
      return json(200, api.pedidos.filter((p) => p.clienteCorreo === sesionDe(rol).correo));
    }
    if (ruta === "/pedidos" && metodo === "GET") {
      if (rol !== "ADMIN") return json(403, { status: 403, mensaje: "No tienes permisos" });
      return json(200, api.pedidos);
    }
    return json(404, { status: 404, mensaje: "Ruta no encontrada" });
  }));

  return api;
}
