package pe.habitos.goal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.ColumnDefault;
import pe.habitos.habit.Habit;
import pe.habitos.user.AppUser;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "metas")
public class Goal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false)
    private AppUser owner;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_habito", nullable = false)
    private Habit habit;

    @NotBlank
    @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String titulo;

    @DecimalMin("0.00")
    @DecimalMax("100.00")
    @Column(name = "progreso_porcentaje", nullable = false, precision = 5, scale = 2)
    @ColumnDefault("0.00")
    private BigDecimal progresoPorcentaje = BigDecimal.ZERO;

    @NotNull
    @Column(name = "fecha_limite", nullable = false)
    private LocalDate fechaLimite;

    @NotBlank
    @Size(max = 30)
    @Column(nullable = false, length = 30)
    private String estado = "En progreso";

    protected Goal() {
    }

    public Goal(AppUser owner, Habit habit, String titulo, BigDecimal progresoPorcentaje,
                LocalDate fechaLimite, String estado) {
        this.owner = owner;
        update(habit, titulo, progresoPorcentaje, fechaLimite, estado);
    }

    public void update(Habit habit, String titulo, BigDecimal progresoPorcentaje,
                       LocalDate fechaLimite, String estado) {
        this.habit = habit;
        this.titulo = titulo;
        this.progresoPorcentaje = progresoPorcentaje;
        this.fechaLimite = fechaLimite;
        this.estado = estado;
    }

    public Long getId() {
        return id;
    }

    public Habit getHabit() {
        return habit;
    }

    public String getTitulo() {
        return titulo;
    }

    public BigDecimal getProgresoPorcentaje() {
        return progresoPorcentaje;
    }

    public LocalDate getFechaLimite() {
        return fechaLimite;
    }

    public String getEstado() {
        return estado;
    }
}
