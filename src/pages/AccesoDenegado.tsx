import Boton from "../components/atoms/Boton";

/** Página: 403, el usuario tiene sesión pero su rol no permite ver la ruta. */
export default function AccesoDenegado() {
  return (
    <section className="container py-5 text-center">
      <h1 className="display-4 fw-bold">403</h1>
      <p className="text-secondary">No tienes permisos para ver esta página.</p>
      <Boton to="/">Volver al inicio</Boton>
    </section>
  );
}
