package pe.habitos.reminder;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.habitos.common.ApiException;
import pe.habitos.habit.Habit;
import pe.habitos.habit.HabitRepository;
import pe.habitos.user.AppUser;

import java.util.List;

@Service
public class ReminderService {
    private final ReminderRepository reminders;
    private final HabitRepository habits;

    public ReminderService(ReminderRepository reminders, HabitRepository habits) {
        this.reminders = reminders;
        this.habits = habits;
    }

    @Transactional(readOnly = true)
    public List<ReminderDtos.ReminderResponse> list(AppUser owner) {
        return reminders.findAllByHabit_Owner_IdOrderByHoraAsc(owner.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ReminderDtos.ReminderResponse create(AppUser owner, ReminderDtos.ReminderRequest request) {
        Habit habit = findOwnedHabit(owner, request.habitId());
        Reminder reminder = reminders.save(new Reminder(habit, request.hora(),
                request.diasSemana().trim(), request.activo(), request.mensaje().trim()));
        return toResponse(reminder);
    }

    @Transactional
    public ReminderDtos.ReminderResponse update(AppUser owner, Long id, ReminderDtos.ReminderRequest request) {
        Reminder reminder = findOwned(owner, id);
        Habit habit = findOwnedHabit(owner, request.habitId());
        reminder.update(habit, request.hora(), request.diasSemana().trim(),
                request.activo(), request.mensaje().trim());
        return toResponse(reminder);
    }

    @Transactional
    public void delete(AppUser owner, Long id) {
        reminders.delete(findOwned(owner, id));
    }

    private Reminder findOwned(AppUser owner, Long id) {
        return reminders.findByIdAndHabit_Owner_Id(id, owner.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No se encontró el recordatorio."));
    }

    private Habit findOwnedHabit(AppUser owner, Long habitId) {
        return habits.findByIdAndOwner_Id(habitId, owner.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No se encontró el hábito vinculado."));
    }

    private ReminderDtos.ReminderResponse toResponse(Reminder reminder) {
        return new ReminderDtos.ReminderResponse(reminder.getId(), reminder.getHabit().getId(),
                reminder.getHabit().getNombre(), reminder.getHora(), reminder.getDiasSemana(),
                reminder.isActivo(), reminder.getMensaje());
    }
}
