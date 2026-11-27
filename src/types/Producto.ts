export type Categoria = "Adulto" | "Pediátrico";

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  categoria: Categoria;
  stock: number;
  descripcion: string;
  /** URL lista para usar en <img> (se arma a partir de imagenClave). */
  imagen: string;
  /** Nombre de archivo sin extensión tal como lo guarda el backend (p. ej. "sabana-lisa-adulto"). */
  imagenClave: string;
}

/** Lo que se envía al backend para crear o editar un producto (POST / PUT). */
export interface ProductoEntrada {
  nombre: string;
  precio: number;
  categoria: Categoria;
  stock: number;
  descripcion: string;
  imagen: string; // imagenClave
}

export interface ItemCarrito {
  id: number;
  cantidad: number;
}
