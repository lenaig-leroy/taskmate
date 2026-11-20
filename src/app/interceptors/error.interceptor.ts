// Turns HTTP errors into a single, simple format for the components,
// and logs the user out when their session has expired.

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

// What components receive in their error callback.
// err.error is either the API message or a translation key: templates display it with
// the translate pipe, which returns unknown keys unchanged.
export interface ApiError {
  error: string;
  status: number;
}

// Translation keys used when the API doesn't send its own message
const DEFAULT_MESSAGES: Record<number, string> = {
  0: 'errors.network',
  400: 'errors.badRequest',
  401: 'errors.unauthorized',
  403: 'errors.forbidden',
  404: 'errors.notFound',
  409: 'errors.conflict',
  500: 'errors.server',
};

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // An authenticated request was refused: the session has expired or the token is invalid.
      // (A failed login also returns 401, but without a token: it is not concerned.)
      if (error.status === 401 && req.headers.has('Authorization')) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { sessionExpired: true } });
      }

      const apiMessage = error.status < 500 ? error.error?.error : undefined;
      const apiError: ApiError = {
        error: apiMessage || DEFAULT_MESSAGES[error.status] || 'errors.unknown',
        status: error.status,
      };
      return throwError(() => apiError);
    })
  );
};
