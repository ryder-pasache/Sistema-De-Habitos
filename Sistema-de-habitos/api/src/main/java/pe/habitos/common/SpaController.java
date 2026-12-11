package pe.habitos.common;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {
    @GetMapping({"/login", "/goals", "/reminders"})
    public String appPage() {
        return "forward:/index.html";
    }
}
