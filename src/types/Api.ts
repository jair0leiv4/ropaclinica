export type Rol = "ADMIN" | "CLIENTE";

/** Respuesta de /auth/login y /auth/registro (y lo que se persiste como sesión). */
export interface Sesion {
  token: string;
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
  /** Fecha de vencimiento del token en milisegundos (epoch). */
  expiraEn: number;
}

export interface ItemPedidoRespuesta {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

export interface PedidoRespuesta {
  id: number;
  fecha: string;
  clienteNombre: string;
  clienteCorreo: string;
  direccion: string;
  cupon: string | null;
  subtotal: number;
  descuento: number;
  total: number;
  items: ItemPedidoRespuesta[];
}

export interface PedidoEntrada {
  direccion: string;
  cupon?: string | null;
  items: { productoId: number; cantidad: number }[];
}
