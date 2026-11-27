package cl.duoc.ropaclinica.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/** Documentación Swagger UI: http://localhost:8080/swagger-ui.html (botón "Authorize" para pegar el JWT). */
@Configuration
@OpenAPIDefinition(info = @Info(
        title = "API RopaClínica",
        version = "3.0.0",
        description = "Backend de la tienda online de ropa clínica (DSY1104 - Evaluación Parcial 3)"))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}
