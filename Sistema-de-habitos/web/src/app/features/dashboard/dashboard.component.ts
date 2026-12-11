import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { HabitService } from '../../core/habit.service';
import { ApiError, Habit } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="dashboard">
      <div class="welcome-row">
        <div>
          <p class="eyebrow">{{ todayLabel }}</p>
          <h1>Un día a la vez<span>.</span></h1>
          <p class="welcome-copy">La constancia no se trata de hacerlo perfecto. Se trata de seguir volviendo.</p>
        </div>
        <div class="progress-card">
          <div class="progress-ring" [style.--progress]="progress() + '%'"><span>{{ progress() }}<small>%</small></span></div>
          <div><strong>Tu día</strong><p>{{ completedCount() }} de {{ habits().length }} hábitos completados</p></div>
        </div>
      </div>

      <div class="section-heading">
        <div><p class="eyebrow">TU ESPACIO PERSONAL</p><h2>Mis hábitos <span>{{ habits().length }}</span></h2></div>
        <button class="add-button" type="button" (click)="toggleForm()">
          <span>{{ showForm() ? '×' : '+' }}</span> {{ showForm() ? 'Cerrar' : 'Nuevo hábito' }}
        </button>
      </div>

      @if (showForm()) {
        <form class="habit-form" [formGroup]="form" (ngSubmit)="saveHabit()" novalidate>
          <div class="form-title"><strong>{{ editingHabit() ? 'Edita tu hábito' : 'Diseña un hábito para ti' }}</strong><span>Empieza pequeño; la rutina crece contigo.</span></div>
          <div class="form-grid">
            <div class="field wide"><label for="habit-name">Nombre del hábito</label><input id="habit-name" formControlName="nombre" placeholder="Ej. Leer 20 minutos"></div>
            <div class="field"><label for="habit-category">Categoría</label>
              <select id="habit-category" formControlName="categoria">
                <option value="Salud">Salud</option><option value="Estudio">Estudio</option>
                <option value="Bienestar">Bienestar</option><option value="Deporte">Deporte</option><option value="Personal">Personal</option>
              </select>
            </div>
            <div class="field"><label for="habit-frequency">Frecuencia</label>
              <select id="habit-frequency" formControlName="frecuencia">
                <option value="Diaria">Diaria</option><option value="Lunes a Viernes">Lunes a viernes</option><option value="Semanal">Semanal</option>
              </select>
            </div>
            <div class="field"><label for="habit-goal">Meta diaria (minutos)</label><input id="habit-goal" type="number" min="1" max="1440" formControlName="objetivoDiarioMinutos"></div>
            <div class="field wide"><label for="habit-description">Descripción <span>(opcional)</span></label><input id="habit-description" formControlName="descripcion" placeholder="¿Por qué es importante para ti?"></div>
          </div>
          @if (form.invalid && form.touched) { <p class="form-error" role="alert">Revisa los campos obligatorios y sus límites antes de guardar.</p> }
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          <div class="form-actions"><button type="button" class="cancel-button" (click)="cancelForm()">Cancelar</button><button type="submit" class="save-button" [disabled]="saving()">{{ saving() ? 'Guardando...' : editingHabit() ? 'Guardar cambios' : 'Guardar hábito' }}</button></div>
        </form>
      }

      @if (!loading() && habits().length === 0 && error() && errorFor() === null && !showForm()) {
        <div class="empty-state" role="alert">
          <div class="empty-icon">!</div><h3>No pudimos cargar tus hábitos</h3><p>{{ error() }}</p>
          <button class="save-button" type="button" (click)="retryLoad()">Intentar de nuevo</button>
        </div>
      } @else if (loading()) {
        <div class="empty-state"><div class="loader"></div><p>Cargando tus hábitos...</p></div>
      } @else if (habits().length === 0) {
        <div class="empty-state"><div class="empty-icon">✳</div><h3>Todo empieza con una intención</h3><p>Añade tu primer hábito y comienza a construir algo bueno para ti.</p><button class="save-button" type="button" (click)="showForm.set(true)">Crear mi primer hábito</button></div>
      } @else {
        <div class="habit-grid">
          @for (habit of habits(); track habit.id) {
            <article class="habit-card" [class.is-complete]="habit.completadoHoy">
              <div class="card-top">
                <span class="category-chip" [attr.data-category]="habit.categoria">{{ habit.categoria }}</span>
                <div class="card-actions">
                  <button class="edit-button" type="button" [attr.aria-label]="'Editar ' + habit.nombre" (click)="editHabit(habit)">Editar</button>
                  <button class="delete-button" type="button" [attr.aria-label]="'Eliminar ' + habit.nombre" (click)="deleteHabit(habit)">×</button>
                </div>
              </div>
              <h3>{{ habit.nombre }}</h3>
              <p class="habit-description">{{ habit.descripcion || 'Un paso pequeño también cuenta.' }}</p>
              <div class="habit-meta"><span>◷ {{ habit.frecuencia }}</span><span>{{ habit.objetivoDiarioMinutos }} min</span></div>
              <div class="card-bottom">
                <div class="streak"><span>✦</span> {{ habit.rachaDias }} {{ habit.rachaDias === 1 ? 'día' : 'días' }} de racha</div>
                <button class="check-button" type="button" [class.checked]="habit.completadoHoy" [disabled]="savingHabitId() === habit.id"
                        (click)="toggleCompletion(habit)">
                  {{ habit.completadoHoy ? '✓ Hecho' : 'Marcar hecho' }}
                </button>
              </div>
              @if (errorFor() === habit.id) { <p class="inline-error" role="alert">{{ error() }}</p> }
            </article>
          }
        </div>
      }
    </section>
  `,
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly habitService = inject(HabitService);
  readonly habits = signal<Habit[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly savingHabitId = signal<number | null>(null);
  readonly error = signal('');
  readonly errorFor = signal<number | null>(null);
  readonly showForm = signal(false);
  readonly editingHabit = signal<Habit | null>(null);
  readonly completedCount = signal(0);
  readonly progress = signal(0);
  readonly todayLabel = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).toUpperCase();

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    descripcion: ['', [Validators.maxLength(500)]],
    categoria: ['Salud', [Validators.required]],
    frecuencia: ['Diaria', [Validators.required]],
    objetivoDiarioMinutos: [20, [Validators.required, Validators.min(1), Validators.max(1440)]],
  });

  ngOnInit(): void {
    this.loadHabits();
  }

  retryLoad(): void {
    this.error.set('');
    this.loadHabits();
  }

  toggleForm(): void {
    if (this.showForm()) {
      this.cancelForm();
      return;
    }
    this.editingHabit.set(null);
    this.form.reset({ nombre: '', descripcion: '', categoria: 'Salud', frecuencia: 'Diaria', objetivoDiarioMinutos: 20 });
    this.error.set('');
    this.showForm.set(true);
  }

  editHabit(habit: Habit): void {
    this.editingHabit.set(habit);
    this.form.setValue({
      nombre: habit.nombre,
      descripcion: habit.descripcion,
      categoria: habit.categoria,
      frecuencia: habit.frecuencia,
      objetivoDiarioMinutos: habit.objetivoDiarioMinutos,
    });
    this.error.set('');
    this.showForm.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingHabit.set(null);
    this.error.set('');
    this.form.reset({ nombre: '', descripcion: '', categoria: 'Salud', frecuencia: 'Diaria', objetivoDiarioMinutos: 20 });
  }

  saveHabit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) {
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const editing = this.editingHabit();
    const request = editing
      ? this.habitService.update(editing.id, this.form.getRawValue())
      : this.habitService.create(this.form.getRawValue());
    request.subscribe({
      next: (habit) => {
        this.habits.update((items) => editing
          ? items.map((item) => item.id === habit.id ? habit : item)
          : [habit, ...items]);
        this.form.reset({ nombre: '', descripcion: '', categoria: 'Salud', frecuencia: 'Diaria', objetivoDiarioMinutos: 20 });
        this.showForm.set(false);
        this.editingHabit.set(null);
        this.saving.set(false);
        this.updateProgress();
      },
      error: (response: HttpErrorResponse) => this.handleError(response, null),
    });
  }

  toggleCompletion(habit: Habit): void {
    this.savingHabitId.set(habit.id);
    this.error.set('');
    this.errorFor.set(null);
    const completed = !habit.completadoHoy;
    this.habitService.checkin(habit.id, {
      completado: completed,
      minutos: completed ? habit.objetivoDiarioMinutos : 0,
      comentario: '',
    }).subscribe({
      next: (updated) => {
        this.habits.update((items) => items.map((item) => item.id === updated.id ? updated : item));
        this.savingHabitId.set(null);
        this.updateProgress();
      },
      error: (response: HttpErrorResponse) => this.handleError(response, habit.id),
    });
  }

  deleteHabit(habit: Habit): void {
    if (!window.confirm(`¿Eliminar "${habit.nombre}" y su historial?`)) {
      return;
    }
    this.error.set('');
    this.habitService.delete(habit.id).subscribe({
      next: () => {
        this.habits.update((items) => items.filter((item) => item.id !== habit.id));
        this.updateProgress();
      },
      error: (response: HttpErrorResponse) => this.handleError(response, habit.id),
    });
  }

  private loadHabits(): void {
    this.loading.set(true);
    this.habitService.list().subscribe({
      next: (habits) => {
        this.habits.set(habits);
        this.loading.set(false);
        this.updateProgress();
      },
      error: (response: HttpErrorResponse) => {
        this.loading.set(false);
        this.handleError(response, null);
      },
    });
  }

  private updateProgress(): void {
    const items = this.habits();
    const completed = items.filter((habit) => habit.completadoHoy).length;
    this.completedCount.set(completed);
    this.progress.set(items.length ? Math.round((completed / items.length) * 100) : 0);
  }

  private handleError(response: HttpErrorResponse, habitId: number | null): void {
    const apiError = response.error as ApiError | null;
    this.error.set(apiError?.message ?? 'No se pudo completar la solicitud. Intenta de nuevo.');
    this.errorFor.set(habitId);
    this.saving.set(false);
    this.savingHabitId.set(null);
  }
}
