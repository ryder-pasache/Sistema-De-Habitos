package pe.habitos.reminder;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.ColumnDefault;
import pe.habitos.habit.Habit;

import java.time.LocalTime;

@Entity
@Table(name = "recordatorios")
public class Reminder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_habito", nullable = false)
    private Habit habit;

    @NotNull
    @Column(nullable = false)
    private LocalTime hora;

    @NotBlank
    @Size(max = 100)
    @Column(name = "dias_semana", nullable = false, length = 100)
    private String diasSemana;

    @Column(nullable = false)
    @ColumnDefault("true")
    private boolean activo = true;

    @NotBlank
    @Size(max = 200)
    @Column(nullable = false, length = 200)
    private String mensaje;

    protected Reminder() {
    }

    public Reminder(Habit habit, LocalTime hora, String diasSemana, boolean activo, String mensaje) {
        update(habit, hora, diasSemana, activo, mensaje);
    }

    public void update(Habit habit, LocalTime hora, String diasSemana, boolean activo, String mensaje) {
        this.habit = habit;
        this.hora = hora;
        this.diasSemana = diasSemana;
        this.activo = activo;
        this.mensaje = mensaje;
    }

    public Long getId() {
        return id;
    }

    public Habit getHabit() {
        return habit;
    }

    public LocalTime getHora() {
        return hora;
    }

    public String getDiasSemana() {
        return diasSemana;
    }

    public boolean isActivo() {
        return activo;
    }

    public String getMensaje() {
        return mensaje;
    }
}
