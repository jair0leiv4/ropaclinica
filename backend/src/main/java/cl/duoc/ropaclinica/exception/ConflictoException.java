package cl.duoc.ropaclinica.exception;

/** Conflicto de negocio (HTTP 409): stock insuficiente, correo ya registrado, etc. */
public class ConflictoException extends RuntimeException {
    public ConflictoException(String mensaje) {
        super(mensaje);
    }
}
