package cl.duoc.ropaclinica.repository;

import cl.duoc.ropaclinica.model.Pedido;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    @EntityGraph(attributePaths = {"items", "items.producto", "usuario"})
    List<Pedido> findByUsuarioCorreoIgnoreCaseOrderByFechaDesc(String correo);

    @EntityGraph(attributePaths = {"items", "items.producto", "usuario"})
    List<Pedido> findAllByOrderByFechaDesc();
}
