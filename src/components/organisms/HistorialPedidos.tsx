import type { PedidoRespuesta } from "../../types/Api";
import { peso } from "../../utils/formato";

interface HistorialPedidosProps {
  pedidos: PedidoRespuesta[];
  /** true = muestra el cliente de cada pedido (vista del administrador) */
  mostrarCliente?: boolean;
}

/** Organismo: lista de pedidos con su detalle. */
export default function HistorialPedidos({ pedidos, mostrarCliente = false }: HistorialPedidosProps) {
  if (pedidos.length === 0) return <p className="text-center text-secondary">Aún no hay pedidos.</p>;
  return (
    <div className="d-grid gap-3">
      {pedidos.map((p) => (
        <article key={p.id} className="card shadow-sm" aria-label={`Pedido ${p.id}`}>
          <div className="card-body">
            <div className="d-flex flex-wrap justify-content-between gap-2">
              <h3 className="h6 fw-bold mb-0">Pedido N° {p.id}</h3>
              <span className="text-secondary small">{new Date(p.fecha).toLocaleString("es-CL")}</span>
            </div>
            {mostrarCliente && <p className="small mb-1">Cliente: {p.clienteNombre} ({p.clienteCorreo})</p>}
            <p className="small text-secondary mb-2">Despacho: {p.direccion}</p>
            <ul className="list-unstyled small mb-2">
              {p.items.map((i) => (
                <li key={i.productoId}>{i.cantidad} × {i.nombre} — {peso(i.precioUnitario * i.cantidad)}</li>
              ))}
            </ul>
            {p.descuento > 0 && <p className="small text-success mb-1">Cupón {p.cupon}: −{peso(p.descuento)}</p>}
            <p className="mb-0 fw-bold">Total: {peso(p.total)}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
