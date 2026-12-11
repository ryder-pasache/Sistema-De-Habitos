import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { ReminderService } from './core/reminder.service';
import { Reminder } from './core/models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.isAuthenticated()) {
      <header class="topbar">
        <a class="brand" routerLink="/dashboard">
          <span class="brand-mark">h</span>
          <span>habito<span class="brand-dot">.</span></span>
        </a>
        <nav class="main-nav" aria-label="Principal">
          <a routerLink="/dashboard" routerLinkActive="active">Hábitos</a>
          <a routerLink="/goals" routerLinkActive="active">Metas</a>
          <a routerLink="/reminders" routerLinkActive="active">Recordatorios</a>
        </nav>
        <div class="topbar-user">
          @if (notifPermission() !== 'granted') {
            <button
              type="button"
              (click)="requestBrowserPermission()"
              style="background:#e7f2e9;border:1px solid #cce3d1;border-radius:8px;color:#2e6945;cursor:pointer;font-size:11px;font-weight:650;padding:6px 10px;">
              🔔 Activar alertas
            </button>
          }
          <span class="user-greeting">Hola, {{ userName() }}</span>
          <button type="button" class="logout-button" (click)="logout()">Cerrar sesión</button>
        </div>
      </header>
    }

    @if (activeAlert()) {
      <div
        role="alert"
        style="align-items:center;background:#223229;border-left:4px solid #68c288;border-radius:12px;bottom:24px;box-shadow:0 12px 30px rgba(0,0,0,.22);color:#fff;display:flex;gap:14px;max-width:360px;padding:14px 18px;position:fixed;right:24px;z-index:100;">
        <span style="font-size:20px;">⏰</span>
        <div style="flex:1;">
          <strong style="display:block;font-size:13px;">¡Es hora de tu hábito!</strong>
          <span style="color:#d6e2da;font-size:12px;">{{ activeAlert() }}</span>
        </div>
        <button
          type="button"
          (click)="activeAlert.set(null)"
          style="background:transparent;border:0;color:#9eb0a4;cursor:pointer;font-size:18px;padding:0 4px;">
          ×
        </button>
      </div>
    }

    <main>
      <router-outlet />
    </main>

    <footer>
      <span>✦</span> Cada pequeño paso cuenta <span>✦</span>
    </footer>
  `,
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly reminderService = inject(ReminderService);
  private readonly router = inject(Router);

  readonly notifPermission = signal<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );
  readonly activeAlert = signal<string | null>(null);

  private checkInterval?: ReturnType<typeof setInterval>;
  private readonly triggeredToday = new Set<string>();

  userName(): string {
    const a = this.auth as any;
    const u = typeof a.currentUser === 'function' ? a.currentUser() : a.currentUser;
    return u?.nombre ?? a.nombre?.() ?? '';
  }

  ngOnInit(): void {
    this.checkInterval = setInterval(() => this.checkReminders(), 15000);
  }

  ngOnDestroy(): void {
    if (this.checkInterval) clearInterval(this.checkInterval);
  }

  async requestBrowserPermission(): Promise<void> {
    if (typeof Notification === 'undefined') return;
    const permission = await Notification.requestPermission();
    this.notifPermission.set(permission);
    this.playChime();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  private checkReminders(): void {
    if (!this.auth.isAuthenticated()) return;

    const now = new Date();
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const todayKey = now.toISOString().slice(0, 10);

    this.reminderService.list().subscribe({
      next: (reminders: Reminder[]) => {
        for (const r of reminders) {
          if (!r.activo) continue;
          const reminderHHMM = (r.hora ?? '').slice(0, 5);
          const uniqueKey = `${r.id}-${todayKey}-${currentHHMM}`;

          if (reminderHHMM === currentHHMM && !this.triggeredToday.has(uniqueKey)) {
            this.triggeredToday.add(uniqueKey);
            this.triggerAlert(r);
          }
        }
      },
    });
  }

  private triggerAlert(reminder: Reminder): void {
    const r = reminder as any;
    const label = r.mensaje || r.titulo || r.habitNombre || 'Tienes un hábito programado para esta hora.';
    this.activeAlert.set(`${label} (${(reminder.hora ?? '').slice(0, 5)})`);
    this.playChime();

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('habito. — Recordatorio', { body: label });
    }
  }

  private playChime(): void {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // Ignora si el navegador bloquea audio antes de interacción
    }
  }
}