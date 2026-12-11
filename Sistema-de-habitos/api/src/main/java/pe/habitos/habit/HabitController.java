package pe.habitos.habit;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.habitos.user.AppUser;

import java.util.List;

@RestController
@RequestMapping("/api/habits")
public class HabitController {
    private final HabitService habitService;

    public HabitController(HabitService habitService) {
        this.habitService = habitService;
    }

    @GetMapping
    public List<HabitDtos.HabitResponse> list(@AuthenticationPrincipal AppUser user) {
        return habitService.list(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public HabitDtos.HabitResponse create(@AuthenticationPrincipal AppUser user,
                                          @Valid @RequestBody HabitDtos.HabitRequest request) {
        return habitService.create(user, request);
    }

    @PutMapping("/{id}")
    public HabitDtos.HabitResponse update(@AuthenticationPrincipal AppUser user,
                                          @PathVariable Long id,
                                          @Valid @RequestBody HabitDtos.HabitRequest request) {
        return habitService.update(user, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUser user, @PathVariable Long id) {
        habitService.delete(user, id);
    }

    @PostMapping("/{id}/checkins")
    public HabitDtos.HabitResponse checkin(@AuthenticationPrincipal AppUser user,
                                           @PathVariable Long id,
                                           @Valid @RequestBody HabitDtos.CheckinRequest request) {
        return habitService.checkin(user, id, request);
    }
}
