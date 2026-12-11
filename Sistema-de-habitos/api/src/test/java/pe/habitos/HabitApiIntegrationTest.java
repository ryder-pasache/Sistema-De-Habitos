package pe.habitos;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import pe.habitos.habit.HabitCheckinRepository;
import pe.habitos.habit.HabitRepository;
import pe.habitos.goal.GoalRepository;
import pe.habitos.reminder.ReminderRepository;
import pe.habitos.user.UserRepository;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class HabitApiIntegrationTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository users;

    @Autowired
    private HabitRepository habits;

    @Autowired
    private HabitCheckinRepository checkins;

    @Autowired
    private GoalRepository goals;

    @Autowired
    private ReminderRepository reminders;

    @BeforeEach
    void cleanDatabase() {
        goals.deleteAll();
        reminders.deleteAll();
        checkins.deleteAll();
        habits.deleteAll();
        users.deleteAll();
    }

    @Test
    void registerCreateAndCompleteHabitThroughRestApi() throws Exception {
        mockMvc.perform(get("/api/habits"))
                .andExpect(status().isUnauthorized());

        String registerResponse = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"Ana","correo":"ana@example.com","contrasena":"Password123!"}
                                """))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String token = objectMapper.readTree(registerResponse).get("token").asText();

        mockMvc.perform(get("/api/admin/status")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        String habitResponse = mockMvc.perform(post("/api/habits")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"Leer","descripcion":"Leer cada día","categoria":"Estudio","frecuencia":"Diaria","objetivoDiarioMinutos":20}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.completadoHoy", is(false)))
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode habit = objectMapper.readTree(habitResponse);

        mockMvc.perform(post("/api/habits/" + habit.get("id").asLong() + "/checkins")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"completado":true,"minutos":25,"comentario":"Capítulo terminado"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completadoHoy", is(true)))
                .andExpect(jsonPath("$.minutosHoy", is(25)))
                .andExpect(jsonPath("$.rachaDias", is(1)));

        mockMvc.perform(post("/api/goals")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"titulo":"Leer un libro","habitId":%d,"progresoPorcentaje":20.00,"fechaLimite":"2027-01-30","estado":"En progreso"}
                                """.formatted(habit.get("id").asLong())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.habitName", is("Leer")));

        mockMvc.perform(post("/api/goals")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"titulo":"Inválida","habitId":%d,"progresoPorcentaje":120,"fechaLimite":"2027-01-30","estado":"En progreso"}
                                """.formatted(habit.get("id").asLong())))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/reminders")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"habitId":%d,"hora":"08:30:00","diasSemana":"Diaria","activo":true,"mensaje":"Hora de leer"}
                                """.formatted(habit.get("id").asLong())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.habitName", is("Leer")));
    }

    @Test
    void rejectsInvalidHabitData() throws Exception {
        String registerResponse = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"Luis","correo":"luis@example.com","contrasena":"Password123!"}
                                """))
                .andReturn()
                .getResponse()
                .getContentAsString();
        String token = objectMapper.readTree(registerResponse).get("token").asText();

        mockMvc.perform(post("/api/habits")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"","descripcion":"","categoria":"Salud","frecuencia":"Diaria","objetivoDiarioMinutos":0}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.nombre").exists())
                .andExpect(jsonPath("$.errors.objetivoDiarioMinutos").exists());
    }

    @Test
    void servesAngularEntryPointForClientRoutes() throws Exception {
        for (String path : new String[]{"/login", "/goals", "/reminders"}) {
            mockMvc.perform(get(path))
                    .andExpect(status().isOk())
                    .andExpect(forwardedUrl("/index.html"));
        }
    }
}
