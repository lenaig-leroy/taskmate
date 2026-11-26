import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

describe('AuthService', () => {
  const user = { id: 1, username: 'alice', email: 'alice@example.com' };
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('is logged out when there is no session', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.getUser()).toBeNull();
  });

  it('saves the session after a successful login', () => {
    service.login('alice@example.com', 'secret123').subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.body).toEqual({ email: 'alice@example.com', password: 'secret123' });
    req.flush({ message: 'Logged in', user, token: 'jwt-token' });

    expect(service.isAuthenticated()).toBe(true);
    expect(service.getUser()).toEqual(user);
  });

  it('saves nothing when the login fails', () => {
    service.login('alice@example.com', 'wrong').subscribe({ error: () => undefined });
    httpMock
      .expectOne(`${environment.apiUrl}/auth/login`)
      .flush({ error: 'INVALID_CREDENTIALS' }, { status: 401, statusText: 'Unauthorized' });

    expect(service.isAuthenticated()).toBe(false);
  });

  it('updates the stored user after a profile change', () => {
    sessionStorage.setItem('user', JSON.stringify(user));
    service.updateUser('alice2', 'alice2@example.com').subscribe();

    const updated = { ...user, username: 'alice2', email: 'alice2@example.com' };
    httpMock
      .expectOne(`${environment.apiUrl}/auth/profile`)
      .flush({ message: 'Profile updated', user: updated });

    expect(service.getUser()).toEqual(updated);
  });

  it('clears the session on logout', () => {
    sessionStorage.setItem('token', 'jwt-token');
    sessionStorage.setItem('user', JSON.stringify(user));

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.getUser()).toBeNull();
  });
});
