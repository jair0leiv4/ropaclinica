package cl.duoc.ropaclinica.dto;

import cl.duoc.ropaclinica.model.Rol;

/** Respuesta de login/registro: el token JWT y los datos básicos de la sesión. */
public record AuthResponse(String token, Long id, String nombre, String correo, Rol rol, long expiraEn) {
}
