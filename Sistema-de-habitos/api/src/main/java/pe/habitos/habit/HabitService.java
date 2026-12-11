package pe.habitos.habit;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.habitos.common.ApiException;
import pe.habitos.goal.GoalRepository;
import pe.habitos.reminder.ReminderRepository;
import pe.habitos.user.AppUser;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class HabitService {
    private static final ZoneId APP_ZONE = ZoneId.of("America/Lima");

    private final HabitRepository habits;
    private final HabitCheckinRepository checkins;
    private final GoalRepository goals;
    private final ReminderRepository reminders;

    public HabitService(HabitRepository habits, HabitCheckinRepository checkins,
                        GoalRepository goals, ReminderRepository reminders) {
        this.habits = habits;
        this.checkins = checkins;
        this.goals = goals;
        this.reminders = reminders;
    }

    @Transactional(readOnly = true)
    public List<HabitDtos.HabitResponse> list(AppUser owner) {
        return habits.findAllForOwner(owner.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public HabitDtos.HabitResponse create(AppUser owner, HabitDtos.HabitRequest request) {
        ensureUniqueName(owner, request.nombre(), null);
        Habit habit = habits.save(new Habit(owner, request.nombre().trim(), request.descripcion(),
                request.categoria().trim(), request.frecuencia().trim(), request.objetivoDiarioMinutos()));
        return toResponse(habit);
    }

    @Transactional
    public HabitDtos.HabitResponse update(AppUser owner, Long id, HabitDtos.HabitRequest request) {
        Habit habit = findOwned(owner, id);
        ensureUniqueName(owner, request.nombre(), id);
        habit.update(request.nombre().trim(), request.descripcion(), request.categoria().trim(),
                request.frecuencia().trim(), request.objetivoDiarioMinutos());
        return toResponse(habit);
    }

    @Transactional
    public void delete(AppUser owner, Long id) {
        Habit habit = findOwned(owner, id);
        goals.deleteAllByHabit_Id(id);
        reminders.deleteAllByHabit_Id(id);
        checkins.deleteAllByHabit_Id(id);
        habits.delete(habit);
    }

    @Transactional
    public HabitDtos.HabitResponse checkin(AppUser owner, Long id, HabitDtos.CheckinRequest request) {
        Habit habit = findOwned(owner, id);
        LocalDate today = LocalDate.now(APP_ZONE);
        HabitCheckin checkin = checkins.findByHabit_IdAndFecha(id, today)
                .orElseGet(() -> new HabitCheckin(habit, today, request.completado(),
                        request.minutos(), request.comentario()));
        checkin.update(request.completado(), request.minutos(), request.comentario());
        checkins.save(checkin);
        return toResponse(habit);
    }

    private Habit findOwned(AppUser owner, Long id) {
        return habits.findByIdAndOwner_Id(id, owner.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No se encontró el hábito."));
    }

    private void ensureUniqueName(AppUser owner, String name, Long currentId) {
        boolean exists = habits.existsByOwner_IdAndNombreIgnoreCase(owner.getId(), name.trim());
        if (exists && (currentId == null || habits.findByIdAndOwner_Id(currentId, owner.getId())
                .map(habit -> !habit.getNombre().equalsIgnoreCase(name.trim()))
                .orElse(true))) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya tienes un hábito con ese nombre.");
        }
    }

    private HabitDtos.HabitResponse toResponse(Habit habit) {
        LocalDate today = LocalDate.now(APP_ZONE);
        HabitCheckin todayCheckin = checkins.findByHabit_IdAndFecha(habit.getId(), today).orElse(null);
        List<HabitCheckin> history = checkins.findAllByHabit_IdOrderByFechaDesc(habit.getId());
        return new HabitDtos.HabitResponse(
                habit.getId(), habit.getNombre(), habit.getDescripcion(), habit.getCategoria(),
                habit.getFrecuencia(), habit.getObjetivoDiarioMinutos(), habit.getCreadoEn(),
                todayCheckin != null && todayCheckin.isCompletado(),
                todayCheckin == null ? 0 : todayCheckin.getMinutos(),
                calculateStreak(history, today));
    }

    private int calculateStreak(List<HabitCheckin> history, LocalDate today) {
        int streak = 0;
        LocalDate expected = today;
        if (!history.isEmpty() && history.get(0).getFecha().isBefore(today)) {
            expected = today.minusDays(1);
        }
        for (HabitCheckin checkin : history) {
            if (!checkin.isCompletado()) {
                continue;
            }
            if (checkin.getFecha().equals(expected)) {
                streak++;
                expected = expected.minusDays(1);
            } else if (checkin.getFecha().isBefore(expected)) {
                break;
            }
        }
        return streak;
    }
}
