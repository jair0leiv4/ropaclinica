import { peticion } from "./api";
import { urlImagen } from "../data/imagenes";
import type { Producto, ProductoEntrada } from "../types/Producto";

/** Forma del producto tal como viene del backend. */
interface ProductoApi extends Omit<Producto, "imagen" | "imagenClave"> {
  imagen: string;
}

const aProducto = (p: ProductoApi): Producto => ({ ...p, imagenClave: p.imagen, imagen: urlImagen(p.imagen) });

export const listarProductos = async (): Promise<Producto[]> =>
  (await peticion<ProductoApi[]>("/productos")).map(aProducto);

export const crearProducto = async (datos: ProductoEntrada): Promise<Producto> =>
  aProducto(await peticion<ProductoApi>("/productos", { metodo: "POST", cuerpo: datos, auth: true }));

export const actualizarProducto = async (id: number, datos: ProductoEntrada): Promise<Producto> =>
  aProducto(await peticion<ProductoApi>(`/productos/${id}`, { metodo: "PUT", cuerpo: datos, auth: true }));

export const eliminarProducto = (id: number) =>
  peticion<void>(`/productos/${id}`, { metodo: "DELETE", auth: true });
