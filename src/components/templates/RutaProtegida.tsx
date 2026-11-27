import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AccesoDenegado from "../../pages/AccesoDenegado";
import type { Rol } from "../../types/Api";

/**
 * Template: protege un grupo de rutas.
 *  - Sin sesión → redirige a /login (y recuerda a dónde quería ir).
 *  - Con sesión pero sin el rol requerido → muestra 403.
 */
export default function RutaProtegida({ rol }: { rol?: Rol }) {
  const { sesion } = useAuth();
  const ubicacion = useLocation();
  if (!sesion) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  if (rol && sesion.rol !== rol) return <AccesoDenegado />;
  return <Outlet />;
}
