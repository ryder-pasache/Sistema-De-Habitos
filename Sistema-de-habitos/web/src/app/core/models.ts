export interface AuthResponse {
  token: string;
  nombre: string;
  correo: string;
  role: string;
}

export interface Habit {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  frecuencia: string;
  objetivoDiarioMinutos: number;
  creadoEn: string;
  completadoHoy: boolean;
  minutosHoy: number;
  rachaDias: number;
}

export interface HabitRequest {
  nombre: string;
  descripcion: string;
  categoria: string;
  frecuencia: string;
  objetivoDiarioMinutos: number;
}

export interface Goal {
  id: number;
  habitId: number;
  habitName: string;
  titulo: string;
  progresoPorcentaje: number;
  fechaLimite: string;
  estado: string;
}

export interface GoalRequest {
  habitId: number;
  titulo: string;
  progresoPorcentaje: number;
  fechaLimite: string;
  estado: string;
}

export interface Reminder {
  id: number;
  habitId: number;
  habitName: string;
  hora: string;
  diasSemana: string;
  activo: boolean;
  mensaje: string;
}

export interface ReminderRequest {
  habitId: number;
  hora: string;
  diasSemana: string;
  activo: boolean;
  mensaje: string;
}

export interface CheckinRequest {
  completado: boolean;
  minutos: number;
  comentario: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string>;
}
