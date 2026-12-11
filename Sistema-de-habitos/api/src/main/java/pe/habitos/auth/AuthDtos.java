package pe.habitos.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import pe.habitos.user.AppUser;

public final class AuthDtos {
    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Size(max = 100) String nombre,
            @NotBlank @Email @Size(max = 180) String correo,
            @NotBlank @Size(min = 8, max = 72) String contrasena) {
    }

    public record LoginRequest(
            @NotBlank @Email String correo,
            @NotBlank String contrasena) {
    }

    public record AuthResponse(String token, String nombre, String correo, String role) {
        public static AuthResponse from(AppUser user, String token) {
            return new AuthResponse(token, user.getNombre(), user.getCorreo(), user.getRole().name());
        }
    }
}
