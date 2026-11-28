import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SLOW_REQUEST_MS, slowRequestInterceptor } from './slow-request.interceptor';
import { ServerStatusService } from '../services/server-status.service';

describe('slowRequestInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let status: ServerStatusService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([slowRequestInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    status = TestBed.inject(ServerStatusService);
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  it('says nothing about a fast request', () => {
    http.get('/api/tasks').subscribe();
    httpMock.expectOne('/api/tasks').flush([]);
    vi.advanceTimersByTime(SLOW_REQUEST_MS);

    expect(status.waking()).toBe(false);
  });

  it('shows that the server is waking up while a request takes a while', () => {
    http.get('/api/tasks').subscribe();
    vi.advanceTimersByTime(SLOW_REQUEST_MS);
    expect(status.waking()).toBe(true);

    httpMock.expectOne('/api/tasks').flush([]);
    expect(status.waking()).toBe(false);
  });
});
