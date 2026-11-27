import { useCallback, useEffect, useState } from "react";
import AdminProductos from "../components/organisms/AdminProductos";
import HistorialPedidos from "../components/organisms/HistorialPedidos";
import EstadoCarga from "../components/molecules/EstadoCarga";
import TituloSeccion from "../components/molecules/TituloSeccion";
import { listarTodosLosPedidos } from "../services/pedidosApi";
import type { PedidoRespuesta } from "../types/Api";

/** Página (sólo ADMIN): gestión de productos (CRUD) y revisión de todos los pedidos. */
export default function Admin() {
  const [pestana, setPestana] = useState<"productos" | "pedidos">("productos");
  const [pedidos, setPedidos] = useState<PedidoRespuesta[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarPedidos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setPedidos(await listarTodosLosPedidos());
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los pedidos.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (pestana === "pedidos") void cargarPedidos();
  }, [pestana, cargarPedidos]);

  return (
    <section className="container py-5">
      <TituloSeccion texto="Panel de administración" nivel={1} />
      <div className="d-flex justify-content-center gap-2 mb-4" role="group" aria-label="Secciones del panel">
        {(["productos", "pedidos"] as const).map((p) => (
          <button key={p} type="button" aria-pressed={pestana === p}
                  className={`btn btn-sm rounded-pill ${pestana === p ? "btn-rc" : "btn-outline-rc"}`}
                  onClick={() => setPestana(p)}>
            {p === "productos" ? "Productos" : "Pedidos recibidos"}
          </button>
        ))}
      </div>
      {pestana === "productos" ? (
        <AdminProductos />
      ) : (
        <>
          <EstadoCarga cargando={cargando} error={error} onReintentar={cargarPedidos} />
          {!cargando && !error && <HistorialPedidos pedidos={pedidos} mostrarCliente />}
        </>
      )}
    </section>
  );
}
