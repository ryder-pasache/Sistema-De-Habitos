import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ApiError } from '../../core/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="auth-layout">
      <div class="auth-story">
        <div class="story-pill"><span></span> TU PROGRESO, A TU RITMO</div>
        <h1>Los hábitos pequeños<br>cambian <em>todo.</em></h1>
        <p>Un espacio sencillo para crear rutinas, celebrar tu constancia y volver a empezar cuando lo necesites.</p>
        <div class="story-note"><span class="note-icon">✳</span><span><strong>No busques la perfección.</strong><br>Solo vuelve a intentarlo mañana.</span></div>
        <div class="decor decor-one"></div><div class="decor decor-two"></div>
      </div>
      <div class="auth-card">
        <div class="auth-heading">
          <p class="eyebrow">{{ registering() ? 'EMPIEZA HOY' : 'QUÉ BUENO VERTE' }}</p>
          <h2>{{ registering() ? 'Crea tu cuenta' : 'Bienvenido de vuelta' }}</h2>
          <p>{{ registering() ? 'Un hábito a la vez. Tu espacio personal te espera.' : 'Continúa construyendo hábitos que te hacen bien.' }}</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (registering()) {
            <label for="name">Tu nombre</label>
            <input
              id="name"
              type="text"
              formControlName="nombre"
              required
              minlength="2"
              maxlength="100"
              placeholder="¿Cómo te llamas?"
              autocomplete="name">
            @if (form.controls.nombre.touched && form.controls.nombre.invalid) {
              <span class="field-error">Ingresa tu nombre (entre 2 y 100 caracteres).</span>
            }
          }
          <label for="email">Correo electrónico</label>
          <input id="email" type="email" formControlName="correo" required placeholder="tu@correo.com" autocomplete="email">
          @if (form.controls.correo.touched && form.controls.correo.invalid) {
            <span class="field-error">Ingresa un correo válido.</span>
          }
          <label for="password">Contraseña</label>
          <input id="password" type="password" formControlName="contrasena" required minlength="8" maxlength="72" placeholder="Mínimo 8 caracteres"
                 [autocomplete]="registering() ? 'new-password' : 'current-password'">
          @if (form.controls.contrasena.touched && form.controls.contrasena.invalid) {
            <span class="field-error">La contraseña debe tener al menos 8 caracteres.</span>
          }
          @if (error()) { <div class="form-error" role="alert">{{ error() }}</div> }
          <button class="submit-button" type="submit" [disabled]="loading()">
            {{ loading() ? 'Un momento...' : registering() ? 'Crear mi cuenta' : 'Iniciar sesión' }}
            @if (!loading()) { <span aria-hidden="true">→</span> }
          </button>
        </form>
        <p class="switch-mode">
          {{ registering() ? '¿Ya tienes una cuenta?' : '¿Aún no tienes una cuenta?' }}
          <button type="button" (click)="toggleMode()">{{ registering() ? 'Inicia sesión' : 'Regístrate' }}</button>
        </p>
        <p class="privacy">Tus datos son privados y solo tú puedes ver tus hábitos.</p>
      </div>
    </section>
  `,
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly registering = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.minLength(2), Validators.maxLength(100)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(180)]],
    contrasena: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  toggleMode(): void {
    this.registering.update((value) => !value);
    this.error.set('');
    this.form.controls.nombre.setValidators(this.registering()
      ? [Validators.required, Validators.minLength(2), Validators.maxLength(100)]
      : [Validators.minLength(2), Validators.maxLength(100)]);
    this.form.controls.nombre.updateValueAndValidity();
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) {
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const { nombre, correo, contrasena } = this.form.getRawValue();
    const request = this.registering()
      ? this.auth.register(nombre, correo, contrasena)
      : this.auth.login(correo, contrasena);
    request.subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigate(['/']);
      },
      error: (response: HttpErrorResponse) => {
        const apiError = response.error as ApiError | null;
        this.error.set(apiError?.message ?? 'No se pudo completar la solicitud. Intenta de nuevo.');
        this.loading.set(false);
      },
    });
  }
}