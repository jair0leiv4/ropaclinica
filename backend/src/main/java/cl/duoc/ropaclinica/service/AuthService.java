package cl.duoc.ropaclinica.service;

import cl.duoc.ropaclinica.dto.AuthResponse;
import cl.duoc.ropaclinica.dto.LoginRequest;
import cl.duoc.ropaclinica.dto.RegistroRequest;
import cl.duoc.ropaclinica.dto.UsuarioResponse;
import cl.duoc.ropaclinica.exception.ConflictoException;
import cl.duoc.ropaclinica.exception.RecursoNoEncontradoException;
import cl.duoc.ropaclinica.model.Rol;
import cl.duoc.ropaclinica.model.Usuario;
import cl.duoc.ropaclinica.repository.UsuarioRepository;
import cl.duoc.ropaclinica.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Registro e inicio de sesión. Las cuentas nuevas siempre son CLIENTE. */
@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Transactional
    public AuthResponse registrar(RegistroRequest req) {
        String correo = req.correo().trim().toLowerCase();
        if (usuarios.existsByCorreoIgnoreCase(correo)) {
            throw new ConflictoException("Ya existe una cuenta con ese correo");
        }
        Usuario u = usuarios.save(new Usuario(req.nombre().trim(), correo, encoder.encode(req.password()), Rol.CLIENTE));
        return respuesta(u);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        Usuario u = usuarios.findByCorreoIgnoreCase(req.correo().trim())
                .orElseThrow(() -> new BadCredentialsException("credenciales inválidas"));
        if (!encoder.matches(req.password(), u.getPassword())) {
            throw new BadCredentialsException("credenciales inválidas");
        }
        return respuesta(u);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse perfil(String correo) {
        Usuario u = usuarios.findByCorreoIgnoreCase(correo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));
        return new UsuarioResponse(u.getId(), u.getNombre(), u.getCorreo(), u.getRol());
    }

    private AuthResponse respuesta(Usuario u) {
        String token = jwt.generar(u);
        return new AuthResponse(token, u.getId(), u.getNombre(), u.getCorreo(), u.getRol(), jwt.expiracionDe(token));
    }
}
