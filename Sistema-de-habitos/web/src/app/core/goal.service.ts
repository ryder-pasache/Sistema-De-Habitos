import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Goal, GoalRequest } from './models';

@Injectable({ providedIn: 'root' })
export class GoalService {
  constructor(private readonly http: HttpClient) {}

  list(): Observable<Goal[]> {
    return this.http.get<Goal[]>('/api/goals');
  }

  create(goal: GoalRequest): Observable<Goal> {
    return this.http.post<Goal>('/api/goals', goal);
  }

  update(id: number, goal: GoalRequest): Observable<Goal> {
    return this.http.put<Goal>(`/api/goals/${id}`, goal);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/api/goals/${id}`);
  }
}
