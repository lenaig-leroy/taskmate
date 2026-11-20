// Service d'authentification (login, register, profil, changement MDP)
// Utilise sessionStorage pour le token et les infos utilisateur

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/user';

// Réponse API pour login/register
interface AuthResponse {
  message: string; // Message de confirmation du serveur
  user: User; // Données utilisateur (id, username, email)
  token: string; // JWT token d'authentification
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private http = inject(HttpClient);

  // Connecte un utilisateur et stocke le token dans sessionStorage
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response) => {
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem('user', JSON.stringify(response.user));
        sessionStorage.setItem('logged', 'true');
      })
    );
  }

  // Inscrit un nouvel utilisateur et stocke le token
  register(username: string, email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, { username, email, password })
      .pipe(
        tap((response) => {
          sessionStorage.setItem('token', response.token);
          sessionStorage.setItem('user', JSON.stringify(response.user));
          sessionStorage.setItem('logged', 'true');
        })
      );
  }

  // Récupère l'utilisateur depuis sessionStorage
  getUser(): User | null {
    const user = sessionStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // Met à jour le profil (username et email)
  updateUser(username: string, email: string): Observable<{ message: string; user: User }> {
    return this.http
      .put<{ message: string; user: User }>(`${this.apiUrl}/profile`, {
        username,
        email,
      })
      .pipe(
        tap((response) => {
          sessionStorage.setItem('user', JSON.stringify(response.user));
        })
      );
  }

  // Change le mot de passe (nécessite l'ancien)
  changePassword(oldPassword: string, newPassword: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/change-password`, {
      oldPassword,
      newPassword,
    });
  }

  // Vérifie si l'utilisateur est authentifié
  isAuthenticated(): boolean {
    return sessionStorage.getItem('logged') === 'true' && !!sessionStorage.getItem('token');
  }

  // Déconnecte l'utilisateur (supprime token, user, logged)
  logout() {
    sessionStorage.removeItem('logged');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  }
}
