package cl.duoc.ropaclinica.service;

import cl.duoc.ropaclinica.dto.PedidoRequest;
import cl.duoc.ropaclinica.dto.PedidoResponse;
import cl.duoc.ropaclinica.exception.ConflictoException;
import cl.duoc.ropaclinica.exception.RecursoNoEncontradoException;
import cl.duoc.ropaclinica.exception.SolicitudInvalidaException;
import cl.duoc.ropaclinica.model.Pedido;
import cl.duoc.ropaclinica.model.PedidoItem;
import cl.duoc.ropaclinica.model.Producto;
import cl.duoc.ropaclinica.model.Usuario;
import cl.duoc.ropaclinica.repository.PedidoRepository;
import cl.duoc.ropaclinica.repository.ProductoRepository;
import cl.duoc.ropaclinica.repository.UsuarioRepository;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lógica de negocio de pedidos. El servidor NUNCA confía en precios ni totales enviados por el cliente:
 * lee los precios de la base de datos, valida el stock, descuenta el inventario y calcula el cupón.
 */
@Service
public class PedidoService {

    static final String CUPON_VALIDO = "DUOC10";
    static final double DESCUENTO = 0.10;

    private final PedidoRepository pedidos;
    private final ProductoRepository productos;
    private final UsuarioRepository usuarios;

    public PedidoService(PedidoRepository pedidos, ProductoRepository productos, UsuarioRepository usuarios) {
        this.pedidos = pedidos;
        this.productos = productos;
        this.usuarios = usuarios;
    }

    /** Todo o nada: si algo falla (stock, producto inexistente) se revierte la transacción completa. */
    @Transactional
    public PedidoResponse crear(String correo, PedidoRequest req) {
        Usuario usuario = usuarios.findByCorreoIgnoreCase(correo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));

        String cupon = normalizarCupon(req.cupon());

        // Si el mismo producto viene repetido, se suman las cantidades.
        Map<Long, Integer> cantidades = new LinkedHashMap<>();
        req.items().forEach(i -> cantidades.merge(i.productoId(), i.cantidad(), Integer::sum));

        Pedido pedido = new Pedido();
        pedido.setUsuario(usuario);
        pedido.setFecha(LocalDateTime.now());
        pedido.setDireccion(req.direccion().trim());
        pedido.setCupon(cupon);

        int subtotal = 0;
        for (Map.Entry<Long, Integer> e : cantidades.entrySet()) {
            Producto p = productos.findById(e.getKey())
                    .orElseThrow(() -> new RecursoNoEncontradoException("No existe el producto con id " + e.getKey()));
            if (p.getStock() < e.getValue()) {
                throw new ConflictoException("Stock insuficiente de \"" + p.getNombre() + "\": quedan " + p.getStock() + " unidades");
            }
            p.setStock(p.getStock() - e.getValue());
            pedido.agregarItem(new PedidoItem(p, e.getValue(), p.getPrecio()));
            subtotal += p.getPrecio() * e.getValue();
        }

        int descuento = cupon != null ? (int) Math.round(subtotal * DESCUENTO) : 0;
        pedido.setSubtotal(subtotal);
        pedido.setDescuento(descuento);
        pedido.setTotal(subtotal - descuento);

        return aRespuesta(pedidos.save(pedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> misPedidos(String correo) {
        return pedidos.findByUsuarioCorreoIgnoreCaseOrderByFechaDesc(correo).stream().map(this::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> todos() {
        return pedidos.findAllByOrderByFechaDesc().stream().map(this::aRespuesta).toList();
    }

    private String normalizarCupon(String cupon) {
        if (cupon == null || cupon.isBlank()) return null;
        String c = cupon.trim().toUpperCase();
        if (!CUPON_VALIDO.equals(c)) throw new SolicitudInvalidaException("El cupón \"" + cupon.trim() + "\" no es válido");
        return c;
    }

    private PedidoResponse aRespuesta(Pedido p) {
        List<PedidoResponse.ItemPedidoResponse> items = p.getItems().stream()
                .map(i -> new PedidoResponse.ItemPedidoResponse(
                        i.getProducto().getId(), i.getProducto().getNombre(), i.getCantidad(), i.getPrecioUnitario()))
                .toList();
        return new PedidoResponse(p.getId(), p.getFecha(), p.getUsuario().getNombre(), p.getUsuario().getCorreo(),
                p.getDireccion(), p.getCupon(), p.getSubtotal(), p.getDescuento(), p.getTotal(), items);
    }
}
