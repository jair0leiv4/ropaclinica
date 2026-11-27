/** Imágenes disponibles en /public/img (el backend guarda sólo la clave). */
export const IMAGENES = [
  "sabana-elastico-adulto", "sabana-lisa-adulto", "cobertor-adulto", "cubrecama-adulto", "camisa-adulto",
  "sabana-elastico-pediatrico", "sabana-lisa-pediatrico", "cobertor-pediatrico", "cubrecama-pediatrico", "camisa-pediatrico",
] as const;

export const urlImagen = (clave: string) => `${import.meta.env.BASE_URL}img/${clave}.svg`;
