import { useState } from "react";
import { Link } from "react-router-dom";
import EnlaceNav from "../atoms/EnlaceNav";
import IndicadorCarrito from "../molecules/IndicadorCarrito";
import { useAuth } from "../../context/AuthContext";

/** Organismo: barra de navegación Bootstrap (colapsable en móvil, controlada con useState). Muestra la sesión activa. */
export default function BarraNavegacion() {
  const [abierto, setAbierto] = useState(false);
  const { sesion, esAdmin, logout } = useAuth();
  const cerrar = () => setAbierto(false);

  return (
    <nav className="navbar navbar-expand-md bg-white border-bottom sticky-top" aria-label="Navegación principal">
      <div className="container">
        <Link to="/" className="navbar-brand logo" onClick={cerrar}>RopaClínica</Link>
        <button className="navbar-toggler" type="button" aria-controls="menu-principal"
                aria-expanded={abierto} aria-label="Mostrar u ocultar el menú" onClick={() => setAbierto(!abierto)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${abierto ? "show" : ""}`} id="menu-principal" onClick={cerrar}>
          <ul className="navbar-nav me-auto mb-2 mb-md-0 ms-md-4">
            <li className="nav-item"><EnlaceNav to="/" exacto>Home</EnlaceNav></li>
            <li className="nav-item"><EnlaceNav to="/productos">Productos</EnlaceNav></li>
            {sesion && <li className="nav-item"><EnlaceNav to="/mis-pedidos">Mis pedidos</EnlaceNav></li>}
            {esAdmin && <li className="nav-item"><EnlaceNav to="/admin">Administración</EnlaceNav></li>}
          </ul>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {sesion ? (
              <>
                <span className="small text-secondary" data-testid="usuario">Hola, {sesion.nombre.split(" ")[0]}</span>
                <button type="button" className="btn btn-sm btn-outline-secondary rounded-pill" onClick={logout}>Salir</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-sm btn-outline-rc">Ingresar</Link>
                <Link to="/registro" className="btn btn-sm btn-link">Crear cuenta</Link>
              </>
            )}
            <IndicadorCarrito />
          </div>
        </div>
      </div>
    </nav>
  );
}
