package cl.duoc.ropaclinica;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ProductoIntegrationTest extends BaseIntegrationTest {

    private static final String NUEVO = """
            {"nombre":"Cobertor hospitalario","precio":15990,"categoria":"Adulto","stock":20,
             "descripcion":"Cobertor liviano y abrigador.","imagen":"cobertor-adulto"}""";

    @Test
    @DisplayName("GET /api/productos es público y lista el catálogo")
    void listarEsPublico() throws Exception {
        mvc.perform(get("/api/productos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].nombre").value("Sábana clínica lisa"));
    }

    @Test
    @DisplayName("GET /api/productos/{id}: existente 200, inexistente 404")
    void obtenerPorId() throws Exception {
        mvc.perform(get("/api/productos/" + sabana.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.precio").value(7990));
        mvc.perform(get("/api/productos/99999")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /api/productos?categoria= filtra por categoría")
    void filtrarPorCategoria() throws Exception {
        mvc.perform(get("/api/productos").param("categoria", "Pediátrico"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("POST sin token responde 401")
    void crearSinTokenEs401() throws Exception {
        mvc.perform(post("/api/productos").contentType(MediaType.APPLICATION_JSON).content(NUEVO))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST como CLIENTE responde 403 (el rol no alcanza)")
    void crearComoClienteEs403() throws Exception {
        mvc.perform(post("/api/productos").header("Authorization", tokenCliente())
                        .contentType(MediaType.APPLICATION_JSON).content(NUEVO))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("POST como ADMIN crea el producto (201 + Location)")
    void crearComoAdmin() throws Exception {
        mvc.perform(post("/api/productos").header("Authorization", tokenAdmin())
                        .contentType(MediaType.APPLICATION_JSON).content(NUEVO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.nombre").value("Cobertor hospitalario"));
        mvc.perform(get("/api/productos")).andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    @DisplayName("POST con datos inválidos responde 400 con el detalle por campo")
    void crearInvalido() throws Exception {
        mvc.perform(post("/api/productos").header("Authorization", tokenAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"\",\"precio\":-5,\"categoria\":\"Otra\",\"stock\":-1,\"descripcion\":\"\",\"imagen\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.nombre").exists())
                .andExpect(jsonPath("$.errores.precio").exists())
                .andExpect(jsonPath("$.errores.categoria").exists())
                .andExpect(jsonPath("$.errores.stock").exists());
    }

    @Test
    @DisplayName("PUT como ADMIN actualiza; id inexistente responde 404")
    void actualizar() throws Exception {
        String cambio = """
                {"nombre":"Sábana lisa reforzada","precio":8490,"categoria":"Adulto","stock":50,
                 "descripcion":"Ahora reforzada.","imagen":"sabana-lisa-adulto"}""";
        mvc.perform(put("/api/productos/" + sabana.getId()).header("Authorization", tokenAdmin())
                        .contentType(MediaType.APPLICATION_JSON).content(cambio))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Sábana lisa reforzada"))
                .andExpect(jsonPath("$.precio").value(8490));
        mvc.perform(put("/api/productos/99999").header("Authorization", tokenAdmin())
                        .contentType(MediaType.APPLICATION_JSON).content(cambio))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("DELETE como ADMIN elimina (204) y luego el producto da 404")
    void eliminar() throws Exception {
        mvc.perform(delete("/api/productos/" + sabana.getId()).header("Authorization", tokenAdmin()))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/productos/" + sabana.getId())).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("DELETE como CLIENTE responde 403")
    void eliminarComoClienteEs403() throws Exception {
        mvc.perform(delete("/api/productos/" + sabana.getId()).header("Authorization", tokenCliente()))
                .andExpect(status().isForbidden());
    }
}
