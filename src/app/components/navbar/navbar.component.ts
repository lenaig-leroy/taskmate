// Navbar avec liens et boutons d'authentification
// Gère le menu mobile et la déconnexion

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  // Injection du Router pour la navigation après déconnexion
  private router = inject(Router);

  // État du menu mobile (ouvert/fermé)
  isMenuOpen = false;

  // AuthService injecté en public pour être accessible dans le template
  constructor(public auth: AuthService) {}

  // Toggle menu mobile
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  // Ferme le menu mobile
  closeMenu() {
    this.isMenuOpen = false;
  }

  // Déconnecte l'utilisateur
  logout() {
    this.auth.logout(); // Supprime token, user, logged du sessionStorage
    this.router.navigate(['/']); // Redirection vers la page d'accueil
    this.closeMenu(); // Ferme le menu mobile si ouvert
  }
}
