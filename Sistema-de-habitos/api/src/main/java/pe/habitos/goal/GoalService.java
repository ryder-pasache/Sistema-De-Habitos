package pe.habitos.goal;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.habitos.common.ApiException;
import pe.habitos.habit.Habit;
import pe.habitos.habit.HabitRepository;
import pe.habitos.user.AppUser;

import java.util.List;

@Service
public class GoalService {
    private final GoalRepository goals;
    private final HabitRepository habits;

    public GoalService(GoalRepository goals, HabitRepository habits) {
        this.goals = goals;
        this.habits = habits;
    }

    @Transactional(readOnly = true)
    public List<GoalDtos.GoalResponse> list(AppUser owner) {
        return goals.findAllByOwner_IdOrderByFechaLimiteAsc(owner.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public GoalDtos.GoalResponse create(AppUser owner, GoalDtos.GoalRequest request) {
        Habit habit = findOwnedHabit(owner, request.habitId());
        Goal goal = goals.save(new Goal(owner, habit, request.titulo().trim(),
                request.progresoPorcentaje(), request.fechaLimite(), request.estado().trim()));
        return toResponse(goal);
    }

    @Transactional
    public GoalDtos.GoalResponse update(AppUser owner, Long id, GoalDtos.GoalRequest request) {
        Goal goal = findOwned(owner, id);
        Habit habit = findOwnedHabit(owner, request.habitId());
        goal.update(habit, request.titulo().trim(), request.progresoPorcentaje(),
                request.fechaLimite(), request.estado().trim());
        return toResponse(goal);
    }

    @Transactional
    public void delete(AppUser owner, Long id) {
        goals.delete(findOwned(owner, id));
    }

    private Goal findOwned(AppUser owner, Long id) {
        return goals.findByIdAndOwner_Id(id, owner.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No se encontró la meta."));
    }

    private Habit findOwnedHabit(AppUser owner, Long habitId) {
        return habits.findByIdAndOwner_Id(habitId, owner.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No se encontró el hábito vinculado."));
    }

    private GoalDtos.GoalResponse toResponse(Goal goal) {
        return new GoalDtos.GoalResponse(goal.getId(), goal.getHabit().getId(),
                goal.getHabit().getNombre(), goal.getTitulo(), goal.getProgresoPorcentaje(),
                goal.getFechaLimite(), goal.getEstado());
    }
}
