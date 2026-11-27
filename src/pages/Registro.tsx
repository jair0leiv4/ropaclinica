import FormularioAuth from "../components/organisms/FormularioAuth";
import TituloSeccion from "../components/molecules/TituloSeccion";

/** Página: creación de cuenta (rol CLIENTE). */
export default function Registro() {
  return (
    <section className="container py-5">
      <TituloSeccion texto="Crear cuenta" nivel={1} />
      <FormularioAuth modo="registro" />
    </section>
  );
}
