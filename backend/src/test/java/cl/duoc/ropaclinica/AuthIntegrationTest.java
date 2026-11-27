package cl.duoc.ropaclinica;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthIntegrationTest extends BaseIntegrationTest {

    private static final String REGISTRO_OK =
            "{\"nombre\":\"Jairo Leiva\",\"correo\":\"jairo@duoc.cl\",\"password\":\"secreta1\"}";

    @Test
    @DisplayName("registro: crea la cuenta con rol CLIENTE y entrega un token JWT")
    void registroOk() throws Exception {
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(REGISTRO_OK))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andExpect(jsonPath("$.rol").value("CLIENTE"))
                .andExpect(jsonPath("$.correo").value("jairo@duoc.cl"));
    }

    @Test
    @DisplayName("registro: correo repetido responde 409")
    void registroDuplicado() throws Exception {
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(REGISTRO_OK))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(REGISTRO_OK))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("registro: correo de dominio no permitido responde 400 con detalle por campo")
    void registroCorreoInvalido() throws Exception {
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Jairo\",\"correo\":\"jairo@hotmail.com\",\"password\":\"secreta1\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.correo", notNullValue()));
    }

    @Test
    @DisplayName("login: credenciales correctas entregan token y rol")
    void loginOk() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"admin@duoc.cl\",\"password\":\"Admin123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andExpect(jsonPath("$.rol").value("ADMIN"));
    }

    @Test
    @DisplayName("login: contraseña incorrecta responde 401")
    void loginPasswordMala() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"admin@duoc.cl\",\"password\":\"incorrecta\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("/me: sin token 401; con token válido 200; con token alterado 401")
    void meRequiereToken() throws Exception {
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());

        String token = tokenCliente();
        mvc.perform(get("/api/auth/me").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value("cliente@duoc.cl"));

        mvc.perform(get("/api/auth/me").header("Authorization", token + "x"))
                .andExpect(status().isUnauthorized());
    }
}
