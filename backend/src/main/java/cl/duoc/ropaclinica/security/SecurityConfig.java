package cl.duoc.ropaclinica.security;

import static org.springframework.security.web.util.matcher.AntPathRequestMatcher.antMatcher;

import cl.duoc.ropaclinica.repository.UsuarioRepository;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Seguridad stateless con JWT y control de acceso por roles:
 *  - Público: login/registro, catálogo (GET /api/productos), Swagger.
 *  - CLIENTE o ADMIN autenticado: crear pedidos y ver los propios.
 *  - Sólo ADMIN: crear/editar/eliminar productos y ver todos los pedidos.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtFilter) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable) // API stateless con token: no usa cookies de sesión
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .headers(h -> h.frameOptions(f -> f.sameOrigin())) // necesario para la consola H2
            .authorizeHttpRequests(a -> a
                .requestMatchers(antMatcher(HttpMethod.OPTIONS, "/**")).permitAll()
                .requestMatchers(antMatcher("/api/auth/login"), antMatcher("/api/auth/registro")).permitAll()
                .requestMatchers(antMatcher("/swagger-ui/**"), antMatcher("/swagger-ui.html"),
                                 antMatcher("/v3/api-docs/**"), antMatcher("/h2-console/**")).permitAll()
                .requestMatchers(antMatcher(HttpMethod.GET, "/api/productos/**")).permitAll()
                .requestMatchers(antMatcher(HttpMethod.POST, "/api/productos/**")).hasRole("ADMIN")
                .requestMatchers(antMatcher(HttpMethod.PUT, "/api/productos/**")).hasRole("ADMIN")
                .requestMatchers(antMatcher(HttpMethod.DELETE, "/api/productos/**")).hasRole("ADMIN")
                .requestMatchers(antMatcher(HttpMethod.GET, "/api/pedidos")).hasRole("ADMIN")
                .requestMatchers(antMatcher("/api/pedidos/**")).hasAnyRole("CLIENTE", "ADMIN")
                .anyRequest().authenticated())
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) -> escribir(res, 401, "Debes iniciar sesión para acceder a este recurso"))
                .accessDeniedHandler((req, res, ex) -> escribir(res, 403, "No tienes permisos para realizar esta acción")))
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private static void escribir(jakarta.servlet.http.HttpServletResponse res, int status, String mensaje)
            throws java.io.IOException {
        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE + ";charset=UTF-8");
        res.getWriter().write("{\"status\":" + status + ",\"mensaje\":\"" + mensaje + "\"}");
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** Evita que Spring Boot cree el usuario por defecto con contraseña aleatoria. */
    @Bean
    UserDetailsService userDetailsService(UsuarioRepository repo) {
        return correo -> repo.findByCorreoIgnoreCase(correo)
                .map(u -> User.withUsername(u.getCorreo()).password(u.getPassword()).roles(u.getRol().name()).build())
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.allowed-origins}") String origenes) {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(Arrays.stream(origenes.split(",")).map(String::trim).toList());
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource fuente = new UrlBasedCorsConfigurationSource();
        fuente.registerCorsConfiguration("/**", cfg);
        return fuente;
    }
}
