import { Route, Routes } from "react-router-dom";
import PlantillaPrincipal from "./components/templates/PlantillaPrincipal";
import Inicio from "./pages/Inicio";
import Productos from "./pages/Productos";
import ProductoDetalle from "./pages/ProductoDetalle";
import Carrito from "./pages/Carrito";
import NoEncontrado from "./pages/NoEncontrado";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import MisPedidos from "./pages/MisPedidos";
import Admin from "./pages/Admin";
import RutaProtegida from "./components/templates/RutaProtegida";

/** Tabla de rutas. Las rutas hijas se dibujan dentro de <Outlet/> de la plantilla. */
export default function App() {
  return (
    <Routes>
      <Route element={<PlantillaPrincipal />}>
        <Route index element={<Inicio />} />
        <Route path="productos" element={<Productos />} />
        <Route path="productos/:id" element={<ProductoDetalle />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        {/* Rutas que exigen sesión iniciada */}
        <Route element={<RutaProtegida />}>
          <Route path="mis-pedidos" element={<MisPedidos />} />
        </Route>
        {/* Rutas sólo para el rol ADMIN */}
        <Route element={<RutaProtegida rol="ADMIN" />}>
          <Route path="admin" element={<Admin />} />
        </Route>
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
