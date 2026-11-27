package cl.duoc.ropaclinica.config;

import cl.duoc.ropaclinica.model.Producto;
import cl.duoc.ropaclinica.model.Rol;
import cl.duoc.ropaclinica.model.Usuario;
import cl.duoc.ropaclinica.repository.ProductoRepository;
import cl.duoc.ropaclinica.repository.UsuarioRepository;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Carga datos iniciales la primera vez que arranca con la base vacía (catálogo + 2 usuarios de demostración). */
@Configuration
@Profile("!test")
public class DataLoader {

    @Bean
    CommandLineRunner cargarDatos(ProductoRepository productos, UsuarioRepository usuarios, PasswordEncoder encoder) {
        return args -> {
            if (productos.count() == 0) {
                productos.saveAll(List.of(
                    new Producto("Sábana clínica con elástico", 9990, "Adulto", 40,
                        "Sábana ajustable con elástico en las esquinas, en algodón resistente al lavado hospitalario a alta temperatura.", "sabana-elastico-adulto"),
                    new Producto("Sábana clínica lisa", 7990, "Adulto", 45,
                        "Sábana plana de algodón, tamaño estándar para cama clínica, fácil de doblar y almacenar.", "sabana-lisa-adulto"),
                    new Producto("Cobertor hospitalario", 15990, "Adulto", 20,
                        "Cobertor liviano y abrigador, apto para lavado industrial a 60 °C sin perder su forma.", "cobertor-adulto"),
                    new Producto("Cubrecama hospitalario", 13990, "Adulto", 18,
                        "Cubrecama resistente para cama clínica, de secado rápido y fácil de desinfectar.", "cubrecama-adulto"),
                    new Producto("Camisa de paciente", 8990, "Adulto", 35,
                        "Camisa hospitalaria con amarras traseras, cómoda para el paciente y de fácil cambio para el personal.", "camisa-adulto"),
                    new Producto("Sábana clínica con elástico pediátrica", 7990, "Pediátrico", 30,
                        "Versión pediátrica de la sábana con elástico, en tamaño reducido para camas de niños.", "sabana-elastico-pediatrico"),
                    new Producto("Sábana clínica lisa pediátrica", 6490, "Pediátrico", 30,
                        "Sábana plana pediátrica, del mismo algodón resistente que la línea de adultos.", "sabana-lisa-pediatrico"),
                    new Producto("Cobertor hospitalario pediátrico", 12990, "Pediátrico", 16,
                        "Cobertor pediátrico abrigador y liviano, en tamaño reducido para cunas y camas de niños.", "cobertor-pediatrico"),
                    new Producto("Cubrecama hospitalario pediátrico", 10990, "Pediátrico", 15,
                        "Cubrecama pediátrico, resistente al lavado frecuente propio de las salas infantiles.", "cubrecama-pediatrico"),
                    new Producto("Camisa de paciente pediátrica", 6990, "Pediátrico", 28,
                        "Camisa hospitalaria pediátrica, cómoda y con amarras traseras fáciles de manejar.", "camisa-pediatrico")
                ));
            }
            if (usuarios.count() == 0) {
                usuarios.save(new Usuario("Administrador", "admin@duoc.cl", encoder.encode("Admin123"), Rol.ADMIN));
                usuarios.save(new Usuario("Cliente Demo", "cliente@duoc.cl", encoder.encode("Cliente123"), Rol.CLIENTE));
            }
        };
    }
}
