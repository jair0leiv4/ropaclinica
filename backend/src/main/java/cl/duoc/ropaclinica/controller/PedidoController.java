package cl.duoc.ropaclinica.controller;

import cl.duoc.ropaclinica.dto.PedidoRequest;
import cl.duoc.ropaclinica.dto.PedidoResponse;
import cl.duoc.ropaclinica.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pedidos")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Pedidos", description = "Compra de productos (requiere sesión iniciada)")
public class PedidoController {

    private final PedidoService service;

    public PedidoController(PedidoService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Confirmar un pedido: valida stock, descuenta inventario y calcula cupón y total")
    public PedidoResponse crear(@Valid @RequestBody PedidoRequest req, Principal principal) {
        return service.crear(principal.getName(), req);
    }

    @GetMapping("/mis-pedidos")
    @Operation(summary = "Historial de pedidos del usuario autenticado")
    public List<PedidoResponse> misPedidos(Principal principal) {
        return service.misPedidos(principal.getName());
    }

    @GetMapping
    @Operation(summary = "Todos los pedidos (ADMIN)")
    public List<PedidoResponse> todos() {
        return service.todos();
    }
}
