import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, Habit, Reminder } from '../../core/models';
import { HabitService } from '../../core/habit.service';
import { ReminderService } from '../../core/reminder.service';

@Component({
  selector: 'app-reminders',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="planning-page">
      <p class="eyebrow">MANTÉN EL RITMO</p>
      <div class="page-heading"><div><h1>Mis recordatorios</h1><p>Elige cuándo quieres que te acompañemos con tus hábitos.</p></div>
        <button class="primary" type="button" (click)="toggleForm()">{{ showForm() ? 'Cerrar' : '+ Nuevo recordatorio' }}</button>
      </div>
      @if (showForm()) {
        <form class="editor" [formGroup]="form" (ngSubmit)="save()" novalidate>
          <h2>{{ editing() ? 'Editar recordatorio' : 'Crear recordatorio' }}</h2>
          <div class="fields">
            <label>Hábito relacionado<select formControlName="habitId">
              <option [ngValue]="0">Selecciona un hábito</option>
              @for (habit of habits(); track habit.id) { <option [ngValue]="habit.id">{{ habit.nombre }}</option> }
            </select></label>
            <label>Hora<input type="time" formControlName="hora"></label>
            <label>Días<input formControlName="diasSemana" maxlength="100" placeholder="Diaria o Lun, Mar, Mié..."></label>
            <label>Mensaje<input formControlName="mensaje" maxlength="200" placeholder="Es hora de leer"></label>
            <label class="checkbox"><input type="checkbox" formControlName="activo"> Recordatorio activo</label>
          </div>
          @if (form.invalid && form.touched) { <p class="error" role="alert">Completa los campos obligatorios correctamente.</p> }
          @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
          <div class="actions"><button type="button" class="secondary" (click)="cancel()">Cancelar</button>
            <button type="submit" class="primary" [disabled]="saving()">{{ saving() ? 'Guardando...' : 'Guardar recordatorio' }}</button></div>
        </form>
      }
      @if (error() && !showForm()) { <p class="error" role="alert">{{ error() }}</p> }
      @if (loading()) { <p class="empty">Cargando recordatorios...</p> }
      @else if (reminders().length === 0 && habits().length === 0) { <p class="empty">Primero crea un hábito para poder programar un recordatorio.</p> }
      @else if (reminders().length === 0) { <p class="empty">Todavía no tienes recordatorios. Programa uno para mantener la constancia.</p> }
      @else {
        <div class="cards">
          @for (reminder of reminders(); track reminder.id) {
            <article class="card">
              <div class="card-heading"><div><span class="eyebrow">{{ reminder.habitName }}</span><h2>{{ reminder.hora.slice(0, 5) }}</h2></div>
                <span class="status" [class.inactive]="!reminder.activo">{{ reminder.activo ? 'Activo' : 'Pausado' }}</span></div>
              <p class="deadline">{{ reminder.diasSemana }} · {{ reminder.mensaje }}</p>
              <div class="actions"><button class="secondary" type="button" (click)="edit(reminder)">Editar</button>
                <button class="danger" type="button" (click)="remove(reminder)">Eliminar</button></div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styleUrl: '../goals/planning.component.scss',
})
export class RemindersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly reminderService = inject(ReminderService);
  private readonly habitService = inject(HabitService);
  readonly reminders = signal<Reminder[]>([]);
  readonly habits = signal<Habit[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly editing = signal<Reminder | null>(null);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    habitId: [0, [Validators.required, Validators.min(1)]],
    hora: ['', Validators.required],
    diasSemana: ['Diaria', [Validators.required, Validators.maxLength(100)]],
    activo: [true],
    mensaje: ['', [Validators.required, Validators.maxLength(200)]],
  });

  ngOnInit(): void {
    this.habitService.list().subscribe({
      next: (habits) => this.habits.set(habits),
      error: (response: HttpErrorResponse) => this.setError(response),
    });
    this.load();
  }

  toggleForm(): void {
    if (this.showForm()) { this.cancel(); return; }
    this.editing.set(null);
    this.error.set('');
    this.form.reset({ habitId: 0, hora: '', diasSemana: 'Diaria', activo: true, mensaje: '' });
    this.showForm.set(true);
  }

  edit(reminder: Reminder): void {
    this.editing.set(reminder);
    this.form.setValue({
      habitId: reminder.habitId,
      hora: reminder.hora.slice(0, 5),
      diasSemana: reminder.diasSemana,
      activo: reminder.activo,
      mensaje: reminder.mensaje,
    });
    this.error.set('');
    this.showForm.set(true);
  }

  cancel(): void {
    this.showForm.set(false);
    this.editing.set(null);
    this.error.set('');
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    const reminder = this.form.getRawValue();
    const editing = this.editing();
    const request = editing
      ? this.reminderService.update(editing.id, reminder)
      : this.reminderService.create(reminder);
    request.subscribe({
      next: (saved) => {
        this.reminders.update((items) => editing
          ? items.map((item) => item.id === saved.id ? saved : item)
          : [...items, saved]);
        this.saving.set(false);
        this.cancel();
      },
      error: (response: HttpErrorResponse) => {
        this.saving.set(false);
        this.setError(response);
      },
    });
  }

  remove(reminder: Reminder): void {
    if (!window.confirm('¿Eliminar este recordatorio?')) return;
    this.reminderService.delete(reminder.id).subscribe({
      next: () => this.reminders.update((items) => items.filter((item) => item.id !== reminder.id)),
      error: (response: HttpErrorResponse) => this.setError(response),
    });
  }

  private load(): void {
    this.reminderService.list().subscribe({
      next: (reminders) => { this.reminders.set(reminders); this.loading.set(false); },
      error: (response: HttpErrorResponse) => { this.loading.set(false); this.setError(response); },
    });
  }

  private setError(response: HttpErrorResponse): void {
    const apiError = response.error as ApiError | null;
    this.error.set(apiError?.message ?? 'No se pudo completar la solicitud. Intenta de nuevo.');
  }
}
