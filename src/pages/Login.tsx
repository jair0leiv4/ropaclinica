import FormularioAuth from "../components/organisms/FormularioAuth";
import TituloSeccion from "../components/molecules/TituloSeccion";

/** Página: inicio de sesión. */
export default function Login() {
  return (
    <section className="container py-5">
      <TituloSeccion texto="Iniciar sesión" nivel={1} />
      <FormularioAuth modo="login" />
    </section>
  );
}
