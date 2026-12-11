package pe.habitos.habit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HabitCheckinRepository extends JpaRepository<HabitCheckin, Long> {
    Optional<HabitCheckin> findByHabit_IdAndFecha(Long habitId, LocalDate fecha);

    List<HabitCheckin> findAllByHabit_IdOrderByFechaDesc(Long habitId);

    void deleteAllByHabit_Id(Long habitId);
}
