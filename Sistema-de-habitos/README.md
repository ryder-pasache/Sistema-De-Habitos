# Habito

Aplicación web para organizar hábitos y registrar el progreso diario. Está desarrollada con Angular (frontend), Spring Boot (API REST), Spring Data JPA y PostgreSQL.

## Funcionalidades

- Registro e inicio de sesión con contraseñas BCrypt y tokens JWT.
- Gestión personal de hábitos: crear, listar, editar y eliminar.
- Registro diario de minutos, comentarios, rachas y cumplimiento.
- Gestión de metas vinculadas a hábitos y recordatorios con horarios y días.
- Validación de formularios en Angular y validación de datos en la API.
- Los hábitos y sus historiales quedan aislados por usuario.

## Requisitos

- Java 25 o superior
- Maven 3.9+
- Node.js 20.19+ y npm
- PostgreSQL 15+ (o Docker para iniciar PostgreSQL)

## Desarrollo local

1. Inicia PostgreSQL. Con Docker instalado, desde la raíz del proyecto:

   ```powershell
   docker compose up -d database
   ```

   La configuración local espera la base `habitos`, usuario `habitos` y contraseña `habitos` en `localhost:5433` (PostgreSQL 18 en esta computadora). Docker publica su PostgreSQL en el mismo puerto local. También puedes configurar `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD`.

2. Inicia la API desde `api`:

   ```powershell
   mvn spring-boot:run
   ```

3. En otra terminal, inicia Angular desde `web`:

   ```powershell
   npm install
   npm start
   ```

4. Abre `http://localhost:4200`. El proxy de desarrollo envía `/api` a Spring Boot en `http://localhost:8080`.

## API principal

| Método | Ruta | Acceso | Propósito |
|---|---|---|---|
| POST | `/api/auth/register` | Público | Registrar usuario |
| POST | `/api/auth/login` | Público | Iniciar sesión y emitir JWT |
| GET | `/api/habits` | JWT | Listar hábitos del usuario |
| POST | `/api/habits` | JWT | Crear hábito |
| PUT | `/api/habits/{id}` | JWT | Editar hábito propio |
| DELETE | `/api/habits/{id}` | JWT | Eliminar hábito propio |
| POST | `/api/habits/{id}/checkins` | JWT | Registrar o actualizar el progreso de hoy |
| GET, POST | `/api/goals` | JWT | Consultar y crear metas propias |
| PUT, DELETE | `/api/goals/{id}` | JWT | Editar y eliminar metas propias |
| GET, POST | `/api/reminders` | JWT | Consultar y crear recordatorios propios |
| PUT, DELETE | `/api/reminders/{id}` | JWT | Editar y eliminar recordatorios propios |
| GET | `/api/admin/status` | JWT + rol ADMIN | Ejemplo de ruta con autorización por rol |
| GET | `/api/health` | Público | Comprobación de disponibilidad |

## Pruebas

Desde `api`, ejecuta `mvn test`. Las pruebas de integración usan H2 y cubren autenticación, acceso protegido, validación y el flujo de registro de progreso sin depender de PostgreSQL.

## Despliegue

El `Dockerfile` compila Angular y Spring Boot en una sola imagen; Spring sirve la aplicación web y la API bajo el mismo origen. `render.yaml` deja listo el servicio Docker gratuito de Render. En el asistente de despliegue configura `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD` con las credenciales de una base PostgreSQL administrada externa, y conserva el `JWT_SECRET` generado por Render. Una opción gratuita es Neon: su nivel Free publica actualmente 1 GB de almacenamiento, 100 horas de cómputo por proyecto y suspensión automática tras 5 minutos sin uso; revisa sus límites antes de publicar.

El nivel gratuito de Render puede suspender el servicio por inactividad y su sistema de archivos es efímero. No uses la base de datos local del contenedor para guardar datos; utiliza una base PostgreSQL externa y revisa sus límites y vigencia gratuita antes de entregar el enlace final.

Para desplegar manualmente: sube este repositorio a GitHub, crea un servicio nuevo en Render usando Blueprint y elige este `render.yaml`. El despliegue requiere que tú autorices la conexión de tu cuenta GitHub/Render y crees/configures la base externa; no se incluyen contraseñas ni se publican datos reales. El plan gratis de Render suspende el sitio después de 15 minutos sin tráfico. Para habilitar una cuenta de administrador, registra primero el usuario y ejecuta `UPDATE usuarios SET role = 'ADMIN' WHERE correo = 'tu-correo';` en PostgreSQL.
