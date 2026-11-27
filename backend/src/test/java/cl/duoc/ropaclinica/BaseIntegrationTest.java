package cl.duoc.ropaclinica;

import cl.duoc.ropaclinica.model.Producto;
import cl.duoc.ropaclinica.model.Rol;
import cl.duoc.ropaclinica.model.Usuario;
import cl.duoc.ropaclinica.repository.PedidoRepository;
import cl.duoc.ropaclinica.repository.ProductoRepository;
import cl.duoc.ropaclinica.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/** Base de las pruebas de integración: levanta toda la app con H2 en memoria y deja datos conocidos. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class BaseIntegrationTest {

    @Autowired protected MockMvc mvc;
    @Autowired protected ObjectMapper json;
    @Autowired protected ProductoRepository productos;
    @Autowired protected UsuarioRepository usuarios;
    @Autowired protected PedidoRepository pedidos;
    @Autowired protected PasswordEncoder encoder;

    protected Producto sabana;

    @BeforeEach
    void datosBase() {
        pedidos.deleteAll();
        productos.deleteAll();
        usuarios.deleteAll();
        usuarios.save(new Usuario("Administrador", "admin@duoc.cl", encoder.encode("Admin123"), Rol.ADMIN));
        usuarios.save(new Usuario("Cliente Demo", "cliente@duoc.cl", encoder.encode("Cliente123"), Rol.CLIENTE));
        sabana = productos.save(new Producto("Sábana clínica lisa", 7990, "Adulto", 10, "Sábana plana de algodón.", "sabana-lisa-adulto"));
    }

    /** Inicia sesión por el endpoint real y devuelve el header Authorization listo para usar. */
    protected String bearer(String correo, String password) throws Exception {
        String respuesta = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"" + correo + "\",\"password\":\"" + password + "\"}"))
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(respuesta).get("token").asText();
    }

    protected String tokenAdmin() throws Exception { return bearer("admin@duoc.cl", "Admin123"); }
    protected String tokenCliente() throws Exception { return bearer("cliente@duoc.cl", "Cliente123"); }
}
