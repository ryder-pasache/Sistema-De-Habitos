import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Reminder, ReminderRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ReminderService {
  constructor(private readonly http: HttpClient) {}

  list(): Observable<Reminder[]> {
    return this.http.get<Reminder[]>('/api/reminders');
  }

  create(reminder: ReminderRequest): Observable<Reminder> {
    return this.http.post<Reminder>('/api/reminders', reminder);
  }

  update(id: number, reminder: ReminderRequest): Observable<Reminder> {
    return this.http.put<Reminder>(`/api/reminders/${id}`, reminder);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/api/reminders/${id}`);
  }
}
