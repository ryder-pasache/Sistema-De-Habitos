package pe.habitos.habit;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class HabitDtos {
    private HabitDtos() {
    }

    public record HabitRequest(
            @NotBlank @Size(max = 80) String nombre,
            @Size(max = 500) String descripcion,
            @NotBlank @Size(max = 40) String categoria,
            @NotBlank @Size(max = 60) String frecuencia,
            @Min(1) @Max(1440) int objetivoDiarioMinutos) {
    }

    public record CheckinRequest(
            boolean completado,
            @Min(0) @Max(1440) int minutos,
            @Size(max = 300) String comentario) {
    }

    public record HabitResponse(
            Long id,
            String nombre,
            String descripcion,
            String categoria,
            String frecuencia,
            int objetivoDiarioMinutos,
            LocalDateTime creadoEn,
            boolean completadoHoy,
            int minutosHoy,
            int rachaDias) {
    }
}
