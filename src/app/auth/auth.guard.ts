import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export const authGuard: CanActivateFn = () => {
  if (inject(AuthService).isAuthenticated()) return true;
  return inject(Router).createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  if (!inject(AuthService).isAuthenticated()) return true;
  return inject(Router).createUrlTree(['/tasks']);
};

// Online demo: sign-up is closed, visitors use the demo account
export const signUpGuard: CanActivateFn = () => {
  if (!environment.demoAccount) return true;
  return inject(Router).createUrlTree(['/login']);
};
