package cl.duoc.ropaclinica.exception;

/** Solicitud con datos inválidos para la lógica de negocio (HTTP 400), p. ej. cupón inexistente. */
public class SolicitudInvalidaException extends RuntimeException {
    public SolicitudInvalidaException(String mensaje) {
        super(mensaje);
    }
}
