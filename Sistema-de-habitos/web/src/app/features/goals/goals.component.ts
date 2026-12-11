import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, Goal, Habit } from '../../core/models';
import { GoalService } from '../../core/goal.service';
import { HabitService } from '../../core/habit.service';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="planning-page">
      <p class="eyebrow">PLANIFICA TU PROGRESO</p>
      <div class="page-heading"><div><h1>Mis metas</h1><p>Convierte tus hábitos en objetivos alcanzables.</p></div>
        <button class="primary" type="button" (click)="toggleForm()">{{ showForm() ? 'Cerrar' : '+ Nueva meta' }}</button>
      </div>
      @if (showForm()) {
        <form class="editor" [formGroup]="form" (ngSubmit)="save()" novalidate>
          <h2>{{ editing() ? 'Editar meta' : 'Crear una meta' }}</h2>
          <div class="fields">
            <label>Nombre de la meta<input formControlName="titulo" maxlength="120" placeholder="Ej. Leer 12 libros"></label>
            <label>Hábito relacionado<select formControlName="habitId">
              <option [ngValue]="0">Selecciona un hábito</option>
              @for (habit of habits(); track habit.id) { <option [ngValue]="habit.id">{{ habit.nombre }}</option> }
            </select></label>
            <label>Progreso (%)<input type="number" formControlName="progresoPorcentaje" min="0" max="100" step="0.01"></label>
            <label>Fecha límite<input type="date" formControlName="fechaLimite"></label>
            <label>Estado<select formControlName="estado"><option>En progreso</option><option>Completada</option><option>Pausada</option></select></label>
          </div>
          @if (form.invalid && form.touched) { <p class="error" role="alert">Completa los campos obligatorios y usa un progreso entre 0 y 100.</p> }
          @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
          <div class="actions"><button type="button" class="secondary" (click)="cancel()">Cancelar</button>
            <button type="submit" class="primary" [disabled]="saving()">{{ saving() ? 'Guardando...' : 'Guardar meta' }}</button></div>
        </form>
      }
      @if (error() && !showForm()) { <p class="error" role="alert">{{ error() }}</p> }
      @if (loading()) { <p class="empty">Cargando metas...</p> }
      @else if (goals().length === 0 && habits().length === 0) { <p class="empty">Primero crea un hábito para poder vincularle una meta.</p> }
      @else if (goals().length === 0) { <p class="empty">Aún no tienes metas. Crea una para darle dirección a tus hábitos.</p> }
      @else {
        <div class="cards">
          @for (goal of goals(); track goal.id) {
            <article class="card">
              <div class="card-heading"><div><span class="eyebrow">{{ goal.habitName }}</span><h2>{{ goal.titulo }}</h2></div>
                <span class="status">{{ goal.estado }}</span></div>
              <div class="progress-label"><span>Progreso</span><strong>{{ goal.progresoPorcentaje }}%</strong></div>
              <progress max="100" [value]="goal.progresoPorcentaje">{{ goal.progresoPorcentaje }}%</progress>
              <p class="deadline">Fecha límite: {{ goal.fechaLimite }}</p>
              <div class="actions"><button class="secondary" type="button" (click)="edit(goal)">Editar</button>
                <button class="danger" type="button" (click)="remove(goal)">Eliminar</button></div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styleUrl: './planning.component.scss',
})
export class GoalsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly goalService = inject(GoalService);
  private readonly habitService = inject(HabitService);
  readonly goals = signal<Goal[]>([]);
  readonly habits = signal<Habit[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly editing = signal<Goal | null>(null);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(120)]],
    habitId: [0, [Validators.required, Validators.min(1)]],
    progresoPorcentaje: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    fechaLimite: ['', Validators.required],
    estado: ['En progreso', Validators.required],
  });

  ngOnInit(): void {
    this.habitService.list().subscribe({
      next: (habits) => this.habits.set(habits),
      error: (response: HttpErrorResponse) => this.setError(response),
    });
    this.load();
  }

  toggleForm(): void {
    if (this.showForm()) {
      this.cancel();
      return;
    }
    this.editing.set(null);
    this.error.set('');
    this.form.reset({ titulo: '', habitId: 0, progresoPorcentaje: 0, fechaLimite: '', estado: 'En progreso' });
    this.showForm.set(true);
  }

  edit(goal: Goal): void {
    this.editing.set(goal);
    this.form.setValue({
      titulo: goal.titulo,
      habitId: goal.habitId,
      progresoPorcentaje: goal.progresoPorcentaje,
      fechaLimite: goal.fechaLimite,
      estado: goal.estado,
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
    const goal = this.form.getRawValue();
    const editing = this.editing();
    const request = editing ? this.goalService.update(editing.id, goal) : this.goalService.create(goal);
    request.subscribe({
      next: (saved) => {
        this.goals.update((items) => editing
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

  remove(goal: Goal): void {
    if (!window.confirm(`¿Eliminar la meta "${goal.titulo}"?`)) return;
    this.goalService.delete(goal.id).subscribe({
      next: () => this.goals.update((items) => items.filter((item) => item.id !== goal.id)),
      error: (response: HttpErrorResponse) => this.setError(response),
    });
  }

  private load(): void {
    this.goalService.list().subscribe({
      next: (goals) => { this.goals.set(goals); this.loading.set(false); },
      error: (response: HttpErrorResponse) => { this.loading.set(false); this.setError(response); },
    });
  }

  private setError(response: HttpErrorResponse): void {
    const apiError = response.error as ApiError | null;
    this.error.set(apiError?.message ?? 'No se pudo completar la solicitud. Intenta de nuevo.');
  }
}
