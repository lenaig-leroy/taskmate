// Guard de route : redirige vers /login si non authentifié

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

// Vérifie l'auth pour les routes protégées
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Vérification de l'authentification
  if (!auth.isAuthenticated()) {
    router.navigate(['/login']);
    return false; // Accès refusé
  }
  return true; // Accès autorisé
};
