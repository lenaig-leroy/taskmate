// Service de gestion des tâches via l'API backend
// CRUD complet avec authentification automatique (authInterceptor)

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Task } from '../models/task';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

// Réponse API pour une tâche unique
interface TaskResponse {
  /** Tâche retournée par l'API */
  task: Task;
  /** Message optionnel de confirmation */
  message?: string;
}

// Réponse API pour une liste de tâches
interface TasksResponse {
  /** Tableau de tâches retournées par l'API */
  tasks: Task[];
}

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly apiUrl = `${environment.apiUrl}/tasks`;
  private http = inject(HttpClient);

  // Récupère toutes les tâches de l'utilisateur connecté
  getTasks(): Observable<Task[]> {
    return this.http.get<TasksResponse>(this.apiUrl).pipe(map((response) => response.tasks));
  }

  // Récupère une tâche par ID
  getTaskById(id: number): Observable<Task> {
    return this.http
      .get<TaskResponse>(`${this.apiUrl}/${id}`)
      .pipe(map((response) => response.task));
  }

  // Crée une nouvelle tâche
  createTask(task: Task): Observable<Task> {
    return this.http.post<TaskResponse>(this.apiUrl, task).pipe(map((response) => response.task));
  }

  // Met à jour une tâche existante
  updateTask(updatedTask: Task): Observable<Task> {
    return this.http
      .put<TaskResponse>(`${this.apiUrl}/${updatedTask.id}`, updatedTask)
      .pipe(map((response) => response.task));
  }

  // Supprime une tâche par ID
  deleteTask(taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${taskId}`);
  }
}
