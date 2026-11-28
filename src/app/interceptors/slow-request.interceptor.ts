import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { ServerStatusService } from '../services/server-status.service';

export const SLOW_REQUEST_MS = 3000;

// A request still pending after 3 seconds shows the "server is starting" banner
export const slowRequestInterceptor: HttpInterceptorFn = (req, next) => {
  const status = inject(ServerStatusService);
  let slow = false;
  const timer = setTimeout(() => {
    slow = true;
    status.requestIsSlow();
  }, SLOW_REQUEST_MS);

  return next(req).pipe(
    finalize(() => {
      clearTimeout(timer);
      if (slow) status.slowRequestDone();
    })
  );
};
