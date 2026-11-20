// Configuration des routes de l'application
// Routes protégées : /tasks, /profile (authGuard)

import { HomeComponent } from './home/home.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { TaskManagerComponent } from './components/task-manager/task-manager.component';
import { ProfileComponent } from './auth/profile/profile.component';
import { authGuard } from './auth/auth.guard';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Composant 404 pour les routes introuvables
@Component({
  selector: 'app-not-found',
  template: `<div class="container text-center mt-5">
    <h1 class="display-1">404</h1>
    <h2>Page non trouvée</h2>
    <p class="text-muted">La page que vous cherchez n'existe pas.</p>
    <a routerLink="/" class="btn btn-primary mt-3">Retour à l'accueil</a>
  </div>`,
  standalone: true,
  imports: [RouterLink],
})
export class NotFoundComponent {}

// Routes publiques : /, /login, /register
// Routes protégées : /tasks, /profile (authGuard)
// Wildcard ** en dernier pour 404
export const routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'tasks', component: TaskManagerComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: '**', component: NotFoundComponent }, // Wildcard en dernier
];
