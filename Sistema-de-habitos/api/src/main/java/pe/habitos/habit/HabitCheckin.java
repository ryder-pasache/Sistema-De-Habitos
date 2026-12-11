package pe.habitos.habit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDate;

@Entity
@Table(name = "registros_habitos", uniqueConstraints = {
        @UniqueConstraint(name = "uk_checkin_habit_date", columnNames = {"id_habito", "fecha"})
})
public class HabitCheckin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_habito", nullable = false)
    private Habit habit;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(nullable = false)
    private boolean completado;

    @Column(name = "minutos", nullable = false)
    @ColumnDefault("0")
    private int minutos;

    @Column(length = 300)
    private String comentario;

    protected HabitCheckin() {
    }

    public HabitCheckin(Habit habit, LocalDate fecha, boolean completado, int minutos, String comentario) {
        this.habit = habit;
        this.fecha = fecha;
        update(completado, minutos, comentario);
    }

    public void update(boolean completado, int minutos, String comentario) {
        this.completado = completado;
        this.minutos = minutos;
        this.comentario = comentario == null ? "" : comentario;
    }

    public LocalDate getFecha() {
        return fecha;
    }

    public boolean isCompletado() {
        return completado;
    }

    public int getMinutos() {
        return minutos;
    }
}
