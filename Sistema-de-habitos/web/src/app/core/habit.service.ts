import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckinRequest, Habit, HabitRequest } from './models';

@Injectable({ providedIn: 'root' })
export class HabitService {
  constructor(private readonly http: HttpClient) {}

  list(): Observable<Habit[]> {
    return this.http.get<Habit[]>('/api/habits');
  }

  create(habit: HabitRequest): Observable<Habit> {
    return this.http.post<Habit>('/api/habits', habit);
  }

  update(id: number, habit: HabitRequest): Observable<Habit> {
    return this.http.put<Habit>(`/api/habits/${id}`, habit);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/api/habits/${id}`);
  }

  checkin(id: number, data: CheckinRequest): Observable<Habit> {
    return this.http.post<Habit>(`/api/habits/${id}/checkins`, data);
  }
}
