package cl.duoc.ropaclinica.dto;

import java.time.LocalDateTime;
import java.util.Map;

/** Formato único de error de la API. `errores` trae el detalle por campo en validaciones. */
public record ErrorResponse(int status, String mensaje, Map<String, String> errores, LocalDateTime timestamp) {

    public static ErrorResponse de(int status, String mensaje) {
        return new ErrorResponse(status, mensaje, null, LocalDateTime.now());
    }

    public static ErrorResponse de(int status, String mensaje, Map<String, String> errores) {
        return new ErrorResponse(status, mensaje, errores, LocalDateTime.now());
    }
}
