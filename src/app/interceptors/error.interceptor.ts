// Intercepteur HTTP : transforme les erreurs HTTP en messages lisibles
// selon le code de statut (0, 400, 401, 403, 404, 409, 500)
// et déconnecte l'utilisateur si sa session a expiré

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

// Format des erreurs transmises aux composants : err.error contient directement le message
export interface ApiError {
  error: string;
  status: number;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Session expirée ou token invalide : une requête authentifiée a été refusée.
      // (Un échec de connexion renvoie aussi 401, mais sans token : il n'est pas concerné.)
      if (error.status === 401 && req.headers.has('Authorization')) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { sessionExpired: true } });
      }

      let errorMessage = 'Une erreur est survenue';

      if (error.error instanceof ErrorEvent) {
        errorMessage = `Erreur: ${error.error.message}`;
      } else {
        switch (error.status) {
          case 0:
            errorMessage = 'Serveur injoignable, vérifiez votre connexion';
            break;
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

      const apiError: ApiError = { error: errorMessage, status: error.status };
      return throwError(() => apiError);
    })
  );
};
