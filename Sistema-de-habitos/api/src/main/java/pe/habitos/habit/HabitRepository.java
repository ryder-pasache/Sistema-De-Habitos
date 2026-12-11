package pe.habitos.habit;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HabitRepository extends JpaRepository<Habit, Long> {
    @Query("select h from Habit h where h.owner.id = :ownerId order by h.creadoEn desc")
    List<Habit> findAllForOwner(@Param("ownerId") Long ownerId);

    Optional<Habit> findByIdAndOwner_Id(Long id, Long ownerId);

    boolean existsByOwner_IdAndNombreIgnoreCase(Long ownerId, String nombre);
}
