package cl.duoc.ropaclinica.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

/** Producto del catálogo (ropa de cama y de paciente). */
@Entity
@Table(name = "productos")
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 120, message = "El nombre admite máximo 120 caracteres")
    @Column(nullable = false, length = 120)
    private String nombre;

    @NotNull(message = "El precio es obligatorio")
    @Min(value = 1, message = "El precio debe ser mayor a 0")
    @Column(nullable = false)
    private Integer precio;

    /** "Adulto" o "Pediátrico". */
    @NotBlank(message = "La categoría es obligatoria")
    @Pattern(regexp = "Adulto|Pediátrico", message = "La categoría debe ser 'Adulto' o 'Pediátrico'")
    @Column(nullable = false, length = 20)
    private String categoria;

    @NotNull(message = "El stock es obligatorio")
    @Min(value = 0, message = "El stock no puede ser negativo")
    @Column(nullable = false)
    private Integer stock;

    @NotBlank(message = "La descripción es obligatoria")
    @Size(max = 500, message = "La descripción admite máximo 500 caracteres")
    @Column(nullable = false, length = 500)
    private String descripcion;

    /** Nombre del archivo de imagen sin extensión (el frontend lo resuelve a /img/{imagen}.svg). */
    @NotBlank(message = "La imagen es obligatoria")
    @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String imagen;

    public Producto() {}

    public Producto(String nombre, Integer precio, String categoria, Integer stock, String descripcion, String imagen) {
        this.nombre = nombre;
        this.precio = precio;
        this.categoria = categoria;
        this.stock = stock;
        this.descripcion = descripcion;
        this.imagen = imagen;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public Integer getPrecio() { return precio; }
    public void setPrecio(Integer precio) { this.precio = precio; }
    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public String getImagen() { return imagen; }
    public void setImagen(String imagen) { this.imagen = imagen; }
}
