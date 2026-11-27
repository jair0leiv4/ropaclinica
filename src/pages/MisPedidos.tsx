import { useCallback, useEffect, useState } from "react";
import HistorialPedidos from "../components/organisms/HistorialPedidos";
import EstadoCarga from "../components/molecules/EstadoCarga";
import TituloSeccion from "../components/molecules/TituloSeccion";
import { listarMisPedidos } from "../services/pedidosApi";
import type { PedidoRespuesta } from "../types/Api";

/** Página (requiere sesión): historial de compras del usuario, leído desde la API. */
export default function MisPedidos() {
  const [pedidos, setPedidos] = useState<PedidoRespuesta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setPedidos(await listarMisPedidos());
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar tus pedidos.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <section className="container py-5">
      <TituloSeccion texto="Mis pedidos" nivel={1} />
      <EstadoCarga cargando={cargando} error={error} onReintentar={cargar} />
      {!cargando && !error && <HistorialPedidos pedidos={pedidos} />}
    </section>
  );
}
