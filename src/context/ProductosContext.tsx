import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Producto } from "../types/Producto";
import { listarProductos } from "../services/productosApi";

interface ProductosContextoValor {
  productos: Producto[];
  cargando: boolean;
  error: string | null;
  buscar: (id: number) => Producto | undefined;
  recargar: () => Promise<void>;
}

const ProductosContext = createContext<ProductosContextoValor | null>(null);

/** Carga el catálogo desde la API REST una vez y lo comparte con toda la aplicación. */
export function ProductosProvider({ children }: { children: ReactNode }) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setProductos(await listarProductos());
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cargar el catálogo.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const valor = useMemo<ProductosContextoValor>(
    () => ({ productos, cargando, error, buscar: (id) => productos.find((p) => p.id === id), recargar }),
    [productos, cargando, error, recargar]
  );
  return <ProductosContext.Provider value={valor}>{children}</ProductosContext.Provider>;
}

export function useProductos(): ProductosContextoValor {
  const ctx = useContext(ProductosContext);
  if (!ctx) throw new Error("useProductos debe usarse dentro de <ProductosProvider>");
  return ctx;
}
