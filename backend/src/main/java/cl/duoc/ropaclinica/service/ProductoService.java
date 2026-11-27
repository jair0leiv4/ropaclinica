package cl.duoc.ropaclinica.service;

import cl.duoc.ropaclinica.exception.RecursoNoEncontradoException;
import cl.duoc.ropaclinica.model.Producto;
import cl.duoc.ropaclinica.repository.ProductoRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Lógica de negocio del catálogo (CRUD de productos). */
@Service
public class ProductoService {

    private final ProductoRepository repo;

    public ProductoService(ProductoRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<Producto> listar(String categoria) {
        return (categoria == null || categoria.isBlank())
                ? repo.findAllByOrderByIdAsc()
                : repo.findByCategoriaOrderByIdAsc(categoria);
    }

    @Transactional(readOnly = true)
    public Producto obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el producto con id " + id));
    }

    @Transactional
    public Producto crear(Producto nuevo) {
        nuevo.setId(null); // el id lo asigna la base de datos
        return repo.save(nuevo);
    }

    @Transactional
    public Producto actualizar(Long id, Producto datos) {
        Producto existente = obtener(id);
        existente.setNombre(datos.getNombre());
        existente.setPrecio(datos.getPrecio());
        existente.setCategoria(datos.getCategoria());
        existente.setStock(datos.getStock());
        existente.setDescripcion(datos.getDescripcion());
        existente.setImagen(datos.getImagen());
        return repo.save(existente);
    }

    @Transactional
    public void eliminar(Long id) {
        Producto existente = obtener(id);
        repo.delete(existente);
        repo.flush(); // fuerza la validación de integridad aquí (si tiene pedidos -> 409)
    }
}
