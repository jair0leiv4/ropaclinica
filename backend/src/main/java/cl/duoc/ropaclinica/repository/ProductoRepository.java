package cl.duoc.ropaclinica.repository;

import cl.duoc.ropaclinica.model.Producto;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    List<Producto> findAllByOrderByIdAsc();
    List<Producto> findByCategoriaOrderByIdAsc(String categoria);
}
