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
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.ColumnDefault;
import pe.habitos.user.AppUser;

import java.time.LocalDateTime;

@Entity
@Table(name = "habitos", uniqueConstraints = {
        @UniqueConstraint(name = "uk_habit_owner_name", columnNames = {"id_usuario", "nombre"})
})
public class Habit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false)
    private AppUser owner;

    @NotBlank
    @Size(max = 80)
    @Column(nullable = false, length = 80)
    private String nombre;

    @Size(max = 500)
    @Column(length = 500)
    private String descripcion = "";

    @NotBlank
    @Size(max = 40)
    @Column(nullable = false, length = 40)
    private String categoria;

    @NotBlank
    @Size(max = 60)
    @Column(nullable = false, length = 60)
    private String frecuencia;

    @Min(1)
    @Max(1440)
    @Column(name = "objetivo_diario_minutos", nullable = false)
    @ColumnDefault("30")
    private int objetivoDiarioMinutos;

    @Column(name = "creado_en", nullable = false)
    @ColumnDefault("CURRENT_TIMESTAMP")
    private LocalDateTime creadoEn;

    protected Habit() {
    }

    public Habit(AppUser owner, String nombre, String descripcion, String categoria,
                 String frecuencia, int objetivoDiarioMinutos) {
        this.owner = owner;
        this.nombre = nombre;
        this.descripcion = descripcion == null ? "" : descripcion;
        this.categoria = categoria;
        this.frecuencia = frecuencia;
        this.objetivoDiarioMinutos = objetivoDiarioMinutos;
        this.creadoEn = LocalDateTime.now();
    }

    public void update(String nombre, String descripcion, String categoria,
                       String frecuencia, int objetivoDiarioMinutos) {
        this.nombre = nombre;
        this.descripcion = descripcion == null ? "" : descripcion;
        this.categoria = categoria;
        this.frecuencia = frecuencia;
        this.objetivoDiarioMinutos = objetivoDiarioMinutos;
    }

    public Long getId() {
        return id;
    }

    public AppUser getOwner() {
        return owner;
    }

    public String getNombre() {
        return nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public String getCategoria() {
        return categoria;
    }

    public String getFrecuencia() {
        return frecuencia;
    }

    public int getObjetivoDiarioMinutos() {
        return objetivoDiarioMinutos;
    }

    public LocalDateTime getCreadoEn() {
        return creadoEn;
    }
}
