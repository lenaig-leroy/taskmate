// Intercepteur HTTP : transforme les erreurs HTTP en messages lisibles
// selon le code de statut (400, 401, 403, 404, 409, 500)

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'Une erreur est survenue';

      if (error.error instanceof ErrorEvent) {
        errorMessage = `Erreur: ${error.error.message}`;
      } else {
        switch (error.status) {
          case 400:
            errorMessage = error.error?.error || 'Requête invalide';
            break;
          case 401:
            errorMessage = error.error?.error || 'Non autorisé';
            break;
          case 403:
            errorMessage = 'Accès interdit';
            break;
          case 404:
            errorMessage = error.error?.error || 'Ressource non trouvée';
            break;
          case 409:
            errorMessage = error.error?.error || 'Conflit';
            break;
          case 500:
            errorMessage = 'Erreur serveur';
            break;
          default:
            errorMessage = error.error?.error || errorMessage;
        }
      }

      return throwError(() => ({ error: errorMessage, status: error.status }));
    })
  );
};
