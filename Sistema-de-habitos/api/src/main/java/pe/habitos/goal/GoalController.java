package pe.habitos.goal;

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
@RequestMapping("/api/goals")
public class GoalController {
    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @GetMapping
    public List<GoalDtos.GoalResponse> list(@AuthenticationPrincipal AppUser user) {
        return goalService.list(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GoalDtos.GoalResponse create(@AuthenticationPrincipal AppUser user,
                                        @Valid @RequestBody GoalDtos.GoalRequest request) {
        return goalService.create(user, request);
    }

    @PutMapping("/{id}")
    public GoalDtos.GoalResponse update(@AuthenticationPrincipal AppUser user, @PathVariable Long id,
                                        @Valid @RequestBody GoalDtos.GoalRequest request) {
        return goalService.update(user, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUser user, @PathVariable Long id) {
        goalService.delete(user, id);
    }
}
