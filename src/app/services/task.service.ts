// The JWT is added to every request by the authInterceptor

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Task } from '../models/task';
import { environment } from '../../environments/environment';

interface TaskResponse {
  task: Task;
  message?: string;
}

interface TasksResponse {
  tasks: Task[];
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly apiUrl = `${environment.apiUrl}/tasks`;
  private http = inject(HttpClient);

  getTasks(): Observable<Task[]> {
    return this.http.get<TasksResponse>(this.apiUrl).pipe(map((response) => response.tasks));
  }

  getTaskById(id: number): Observable<Task> {
    return this.http
      .get<TaskResponse>(`${this.apiUrl}/${id}`)
      .pipe(map((response) => response.task));
  }

  createTask(task: Task): Observable<Task> {
    return this.http.post<TaskResponse>(this.apiUrl, task).pipe(map((response) => response.task));
  }

  updateTask(task: Task): Observable<Task> {
    return this.http
      .put<TaskResponse>(`${this.apiUrl}/${task.id}`, task)
      .pipe(map((response) => response.task));
  }

  deleteTask(taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${taskId}`);
  }
}
