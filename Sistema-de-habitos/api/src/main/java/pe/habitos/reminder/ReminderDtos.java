package pe.habitos.reminder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalTime;

public final class ReminderDtos {
    private ReminderDtos() {
    }

    public record ReminderRequest(
            @NotNull Long habitId,
            @NotNull LocalTime hora,
            @NotBlank @Size(max = 100) String diasSemana,
            @NotNull Boolean activo,
            @NotBlank @Size(max = 200) String mensaje) {
    }

    public record ReminderResponse(
            Long id,
            Long habitId,
            String habitName,
            LocalTime hora,
            String diasSemana,
            boolean activo,
            String mensaje) {
    }
}
