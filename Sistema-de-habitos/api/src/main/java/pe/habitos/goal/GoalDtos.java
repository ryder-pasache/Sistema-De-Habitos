package pe.habitos.goal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public final class GoalDtos {
    private GoalDtos() {
    }

    public record GoalRequest(
            @NotBlank @Size(max = 120) String titulo,
            @NotNull Long habitId,
            @NotNull @DecimalMin("0.00") @DecimalMax("100.00") @Digits(integer = 3, fraction = 2)
            BigDecimal progresoPorcentaje,
            @NotNull LocalDate fechaLimite,
            @NotBlank @Size(max = 30) @Pattern(regexp = "En progreso|Completada|Pausada") String estado) {
    }

    public record GoalResponse(
            Long id,
            Long habitId,
            String habitName,
            String titulo,
            BigDecimal progresoPorcentaje,
            LocalDate fechaLimite,
            String estado) {
    }
}
