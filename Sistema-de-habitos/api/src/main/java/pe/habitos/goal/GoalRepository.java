package pe.habitos.goal;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findAllByOwner_IdOrderByFechaLimiteAsc(Long ownerId);

    Optional<Goal> findByIdAndOwner_Id(Long id, Long ownerId);

    void deleteAllByHabit_Id(Long habitId);
}
