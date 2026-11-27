import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export interface ApiError {
  error: string;
  status: number;
  code?: string;
}

// Used when the API sends no code, or a code without a translation
const STATUS_MESSAGES: Record<number, string> = {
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
  const translate = inject(TranslateService);

  const keyForCode = (code: unknown): string | undefined => {
    if (typeof code !== 'string') return undefined;
    const key = `apiErrors.${code}`;
    return translate.instant(key) !== key ? key : undefined;
  };

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && req.headers.has('Authorization')) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { sessionExpired: true } });
      }

      const code = error.error?.error;
      const apiError: ApiError = {
        error: keyForCode(code) ?? STATUS_MESSAGES[error.status] ?? 'errors.unknown',
        status: error.status,
        code: typeof code === 'string' ? code : undefined,
      };
      return throwError(() => apiError);
    })
  );
};
