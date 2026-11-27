package cl.duoc.ropaclinica.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record PedidoRequest(
        @NotBlank(message = "La dirección de despacho es obligatoria")
        @Size(min = 5, max = 300, message = "La dirección debe tener entre 5 y 300 caracteres")
        String direccion,

        /** Opcional. Hoy el único cupón válido es DUOC10 (10% de descuento). */
        @Size(max = 30, message = "Cupón demasiado largo")
        String cupon,

        @NotEmpty(message = "El pedido debe tener al menos un producto")
        @Valid
        List<ItemPedidoRequest> items) {

    public record ItemPedidoRequest(
            @NotNull(message = "El id del producto es obligatorio") Long productoId,
            @NotNull(message = "La cantidad es obligatoria")
            @Min(value = 1, message = "La cantidad mínima es 1") Integer cantidad) {
    }
}
