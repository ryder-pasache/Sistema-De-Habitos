package pe.habitos.reminder;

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
@RequestMapping("/api/reminders")
public class ReminderController {
    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @GetMapping
    public List<ReminderDtos.ReminderResponse> list(@AuthenticationPrincipal AppUser user) {
        return reminderService.list(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReminderDtos.ReminderResponse create(@AuthenticationPrincipal AppUser user,
                                                @Valid @RequestBody ReminderDtos.ReminderRequest request) {
        return reminderService.create(user, request);
    }

    @PutMapping("/{id}")
    public ReminderDtos.ReminderResponse update(@AuthenticationPrincipal AppUser user, @PathVariable Long id,
                                                @Valid @RequestBody ReminderDtos.ReminderRequest request) {
        return reminderService.update(user, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUser user, @PathVariable Long id) {
        reminderService.delete(user, id);
    }
}
