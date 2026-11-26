import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, Routes } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ProfileComponent } from './auth/profile/profile.component';
import { TaskManagerComponent } from './components/task-manager/task-manager.component';
import { authGuard, guestGuard } from './auth/auth.guard';

@Component({
  selector: 'app-not-found',
  template: `<div class="container text-center mt-5">
    <h1 class="display-1">404</h1>
    <h2>{{ 'notFound.title' | translate }}</h2>
    <p class="text-muted">{{ 'notFound.text' | translate }}</p>
    <a routerLink="/" class="btn btn-primary mt-3">{{ 'notFound.back' | translate }}</a>
  </div>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, TranslatePipe],
})
export class NotFoundComponent {}

// `title` is a translation key, see PageTitleStrategy
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard], title: 'login.title' },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [guestGuard],
    title: 'register.title',
  },
  {
    path: 'tasks',
    component: TaskManagerComponent,
    canActivate: [authGuard],
    title: 'tasks.title',
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard],
    title: 'profile.title',
  },
  { path: '**', component: NotFoundComponent, title: 'notFound.title' }, // Must stay last
];
