import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { ApiError, errorInterceptor } from './error.interceptor';
import { AuthService } from '../auth/auth.service';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        provideTranslateService(),
      ],
    });

    // Only one API code has a translation here, to test the fallback for the others
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { apiErrors: { EMAIL_TAKEN: 'This email is already used' } });
    translate.use('en');

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => httpMock.verify());

  // Sends a request, answers it with an error, and returns what the component receives
  const failWith = (body: object | null, status: number, headers?: HttpHeaders): ApiError => {
    let received: ApiError | undefined;
    http.get('/api/test', { headers }).subscribe({ error: (err: ApiError) => (received = err) });
    httpMock.expectOne('/api/test').flush(body, { status, statusText: 'Error' });
    return received!;
  };

  it('turns a known API code into its translation key', () => {
    expect(failWith({ error: 'EMAIL_TAKEN' }, 409)).toEqual({
      error: 'apiErrors.EMAIL_TAKEN',
      status: 409,
      code: 'EMAIL_TAKEN',
    });
  });

  it('falls back to a message for the HTTP status when the code has no translation', () => {
    const err = failWith({ error: 'SOME_NEW_CODE' }, 409);
    expect(err.error).toBe('errors.conflict');
    expect(err.code).toBe('SOME_NEW_CODE');
  });

  it('uses a generic message for an unexpected status', () => {
    expect(failWith(null, 418).error).toBe('errors.unknown');
  });

  it('reports a network error when the API cannot be reached', () => {
    let received: ApiError | undefined;
    http.get('/api/test').subscribe({ error: (err: ApiError) => (received = err) });
    httpMock.expectOne('/api/test').error(new ProgressEvent('error'));

    expect(received?.error).toBe('errors.network');
  });

  it('logs out and redirects when an authenticated request gets a 401', () => {
    sessionStorage.setItem('token', 'expired-token');
    const headers = new HttpHeaders({ Authorization: 'Bearer expired-token' });

    failWith({ error: 'TOKEN_EXPIRED' }, 401, headers);

    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { sessionExpired: true } });
  });

  it('does not redirect on a failed login (401 without a token)', () => {
    failWith({ error: 'INVALID_CREDENTIALS' }, 401);
    expect(navigate).not.toHaveBeenCalled();
  });
});
