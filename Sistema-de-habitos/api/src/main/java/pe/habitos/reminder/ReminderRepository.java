package pe.habitos.reminder;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {
    List<Reminder> findAllByHabit_Owner_IdOrderByHoraAsc(Long ownerId);

    Optional<Reminder> findByIdAndHabit_Owner_Id(Long id, Long ownerId);

    void deleteAllByHabit_Id(Long habitId);
}
