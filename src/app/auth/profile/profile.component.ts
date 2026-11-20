// Page de profil : modification username/email et changement de mot de passe

import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent {
  // Informations de profil (two-way binding avec ngModel)
  username = '';
  email = '';

  // Champs du formulaire de changement de mot de passe
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';

  // Messages de feedback utilisateur
  message = ''; // Message de succès (vert)
  error = ''; // Message d'erreur (rouge)

  // État du toggle afficher/masquer la section mot de passe
  showPasswordSection = false;

  constructor(private auth: AuthService) {}

  // Charge les informations utilisateur
  ngOnInit() {
    const user = this.auth.getUser();

    if (user) {
      this.username = user.username;
      this.email = user.email;
    }
  }

  // Met à jour le profil (username et email)
  updateProfile() {
    // Validation des champs requis
    if (!this.username || !this.email) {
      this.error = 'Nom et email requis';
      return;
    }

    // Reset messages
    this.error = '';
    this.message = '';

    // Appel API pour mise à jour du profil
    this.auth.updateUser(this.username, this.email).subscribe({
      // Succès : affichage du message de confirmation
      next: (response) => {
        this.error = '';
        this.message = response.message;
        setTimeout(() => (this.message = ''), 5000); // Masquer après 5 secondes
      },
      // Erreur : affichage du message d'erreur
      error: (err: ApiError) => {
        this.message = '';
        this.error = err.error || 'Erreur lors de la mise à jour du profil';
      },
    });
  }

  // Change le mot de passe utilisateur
  updatePassword() {
    this.error = '';
    this.message = '';

    // Validation : tous les champs requis
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.error = 'Tous les champs du mot de passe sont requis';
      return;
    }

    // Validation : longueur minimale du nouveau mot de passe
    if (this.newPassword.length < 6) {
      this.error = 'Le mot de passe doit contenir au moins 6 caractères';
      return;
    }

    // Validation : confirmation du mot de passe
    if (this.newPassword !== this.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    // Appel API pour changement de mot de passe
    this.auth.changePassword(this.oldPassword, this.newPassword).subscribe({
      // Succès : réinitialisation des champs et fermeture de la section
      next: (response) => {
        this.message = response.message;
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.showPasswordSection = false; // Fermer la section
        setTimeout(() => (this.message = ''), 3000); // Masquer après 3 secondes
      },
      // Erreur : affichage du message d'erreur
      error: (err: ApiError) => {
        this.error = err.error || 'Erreur lors de la modification du mot de passe';
      },
    });
  }
}
