package cl.duoc.ropaclinica.dto;

import cl.duoc.ropaclinica.model.Rol;

public record UsuarioResponse(Long id, String nombre, String correo, Rol rol) {
}
