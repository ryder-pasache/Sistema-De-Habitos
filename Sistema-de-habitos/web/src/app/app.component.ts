import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/" aria-label="Habito, inicio">
        <span class="brand-mark">h</span><span>habito<span class="brand-dot">.</span></span>
      </a>
      @if (auth.isAuthenticated()) {
        <nav class="main-nav" aria-label="Navegación principal">
          <a routerLink="/" [routerLinkActiveOptions]="{ exact: true }" routerLinkActive="active">Hábitos</a>
          <a routerLink="/goals" routerLinkActive="active">Metas</a>
          <a routerLink="/reminders" routerLinkActive="active">Recordatorios</a>
        </nav>
        <div class="topbar-user"><span class="user-greeting">Hola, {{ auth.currentUser()?.nombre }}</span>
          <button class="logout-button" type="button" (click)="logout()">Cerrar sesión</button></div>
      }
    </header>
    <main><router-outlet /></main>
    <footer>Pequeños pasos, grandes cambios <span>·</span> Tu espacio personal de hábitos</footer>
  `,
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
