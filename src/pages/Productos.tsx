import { useState } from "react";
import GrillaProductos from "../components/organisms/GrillaProductos";
import TituloSeccion from "../components/molecules/TituloSeccion";
import EstadoCarga from "../components/molecules/EstadoCarga";
import { useProductos } from "../context/ProductosContext";

type Filtro = "Todos" | "Adulto" | "Pediátrico";
const FILTROS: Filtro[] = ["Todos", "Adulto", "Pediátrico"];

/** Página: catálogo completo con filtro por categoría (estado local) con datos de la API. */
export default function Productos() {
  const { productos, cargando, error, recargar } = useProductos();
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const visibles = filtro === "Todos" ? productos : productos.filter((p) => p.categoria === filtro);

  return (
    <section className="container py-5">
      <TituloSeccion texto="Catálogo de productos" nivel={1} />
      <div className="d-flex justify-content-center gap-2 mb-4" role="group" aria-label="Filtrar por categoría">
        {FILTROS.map((f) => (
          <button key={f} type="button" aria-pressed={filtro === f}
                  className={`btn btn-sm rounded-pill ${filtro === f ? "btn-rc" : "btn-outline-rc"}`}
                  onClick={() => setFiltro(f)}>{f}</button>
        ))}
      </div>
      <EstadoCarga cargando={cargando && productos.length === 0} error={error} onReintentar={recargar} />
      {!error && <GrillaProductos productos={visibles} />}
    </section>
  );
}
