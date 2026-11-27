package cl.duoc.ropaclinica.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(
        Long id,
        LocalDateTime fecha,
        String clienteNombre,
        String clienteCorreo,
        String direccion,
        String cupon,
        Integer subtotal,
        Integer descuento,
        Integer total,
        List<ItemPedidoResponse> items) {

    public record ItemPedidoResponse(Long productoId, String nombre, Integer cantidad, Integer precioUnitario) {
    }
}
