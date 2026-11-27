import Hero from "../components/organisms/Hero";
import VideoInformativo from "../components/organisms/VideoInformativo";
import GrillaProductos from "../components/organisms/GrillaProductos";
import TituloSeccion from "../components/molecules/TituloSeccion";
import EstadoCarga from "../components/molecules/EstadoCarga";
import Boton from "../components/atoms/Boton";
import { useProductos } from "../context/ProductosContext";

/** Página: Inicio. Los destacados vienen de la API. */
export default function Inicio() {
  const { productos, cargando, error, recargar } = useProductos();
  const sinDatos = productos.length === 0;
  return (
    <>
      <Hero />
      <VideoInformativo />
      <section className="container py-4">
        <TituloSeccion texto="Productos destacados" />
        <EstadoCarga cargando={cargando && sinDatos} error={error} onReintentar={recargar} />
        {!error && <GrillaProductos productos={productos.slice(0, 4)} />}
        <p className="text-center mt-4">
          <Boton to="/productos">Ver todos los productos</Boton>
        </p>
      </section>
    </>
  );
}
