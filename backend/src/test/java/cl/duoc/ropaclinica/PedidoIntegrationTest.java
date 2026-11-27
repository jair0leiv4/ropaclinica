package cl.duoc.ropaclinica;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PedidoIntegrationTest extends BaseIntegrationTest {

    private String pedido(String cupon, int cantidad) {
        String c = cupon == null ? "null" : "\"" + cupon + "\"";
        return "{\"direccion\":\"Av. Siempre Viva 742\",\"cupon\":" + c + ",\"items\":[{\"productoId\":" + sabana.getId()
                + ",\"cantidad\":" + cantidad + "}]}";
    }

    @Test
    @DisplayName("crear pedido sin sesión responde 401")
    void sinSesion() throws Exception {
        mvc.perform(post("/api/pedidos").contentType(MediaType.APPLICATION_JSON).content(pedido(null, 1)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("crear pedido calcula el total en el servidor y descuenta el stock")
    void creaYDescuentaStock() throws Exception {
        mvc.perform(post("/api/pedidos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON).content(pedido(null, 2)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.subtotal").value(15980))
                .andExpect(jsonPath("$.descuento").value(0))
                .andExpect(jsonPath("$.total").value(15980))
                .andExpect(jsonPath("$.items", hasSize(1)));
        assertEquals(8, productos.findById(sabana.getId()).orElseThrow().getStock());
    }

    @Test
    @DisplayName("el cupón DUOC10 aplica 10% de descuento (mismo cálculo que el frontend)")
    void cuponDuoc10() throws Exception {
        mvc.perform(post("/api/pedidos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON).content(pedido("duoc10", 1)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cupon").value("DUOC10"))
                .andExpect(jsonPath("$.descuento").value(799))
                .andExpect(jsonPath("$.total").value(7191));
    }

    @Test
    @DisplayName("cupón inexistente responde 400 y no descuenta stock")
    void cuponInvalido() throws Exception {
        mvc.perform(post("/api/pedidos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON).content(pedido("FALSO", 1)))
                .andExpect(status().isBadRequest());
        assertEquals(10, productos.findById(sabana.getId()).orElseThrow().getStock());
    }

    @Test
    @DisplayName("stock insuficiente responde 409 y deja el inventario intacto")
    void stockInsuficiente() throws Exception {
        mvc.perform(post("/api/pedidos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON).content(pedido(null, 11)))
                .andExpect(status().isConflict());
        assertEquals(10, productos.findById(sabana.getId()).orElseThrow().getStock());
    }

    @Test
    @DisplayName("pedido sin productos o con cantidad 0 responde 400")
    void pedidoInvalido() throws Exception {
        mvc.perform(post("/api/pedidos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"direccion\":\"Av. Siempre Viva 742\",\"items\":[]}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/pedidos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON).content(pedido(null, 0)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("mis-pedidos devuelve sólo los del usuario; /api/pedidos es sólo para ADMIN")
    void historialYRoles() throws Exception {
        mvc.perform(post("/api/pedidos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON).content(pedido(null, 1)))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/pedidos/mis-pedidos").header("Authorization", tokenCliente()))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/pedidos/mis-pedidos").header("Authorization", tokenAdmin()))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));

        mvc.perform(get("/api/pedidos").header("Authorization", tokenCliente())).andExpect(status().isForbidden());
        mvc.perform(get("/api/pedidos").header("Authorization", tokenAdmin()))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(1)));
    }
}
