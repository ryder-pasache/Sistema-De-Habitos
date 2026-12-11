import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from './models';

const STORAGE_KEY = 'habitos.auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly session = signal<AuthResponse | null>(this.readSession());
  readonly currentUser = computed(() => this.session());
  readonly isAuthenticated = computed(() => !!this.session()?.token);

  constructor(private readonly http: HttpClient) {}

  login(correo: string, contrasena: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', { correo, contrasena })
      .pipe(tap((response) => this.saveSession(response)));
  }

  register(nombre: string, correo: string, contrasena: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', { nombre, correo, contrasena })
      .pipe(tap((response) => this.saveSession(response)));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
  }

  token(): string | null {
    return this.session()?.token ?? null;
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(response));
    this.session.set(response);
  }

  private readSession(): AuthResponse | null {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return null;
    }
    try {
      return JSON.parse(stored) as AuthResponse;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }
}
