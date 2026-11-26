import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { authGuard, guestGuard } from './auth.guard';

describe('Route guards', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  // Guards use inject(): they must run inside Angular's injection context
  const run = (guard: CanActivateFn) =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

  const redirectsTo = (url: string) => TestBed.inject(Router).parseUrl(url);

  describe('authGuard (protected pages)', () => {
    it('lets a logged-in user in', () => {
      sessionStorage.setItem('token', 'jwt-token');
      expect(run(authGuard)).toBe(true);
    });

    it('sends a logged-out user to the login page', () => {
      expect(run(authGuard) as UrlTree).toEqual(redirectsTo('/login'));
    });
  });

  describe('guestGuard (login and sign-up pages)', () => {
    it('lets a logged-out user in', () => {
      expect(run(guestGuard)).toBe(true);
    });

    it('sends a logged-in user to their tasks', () => {
      sessionStorage.setItem('token', 'jwt-token');
      expect(run(guestGuard) as UrlTree).toEqual(redirectsTo('/tasks'));
    });
  });
});
