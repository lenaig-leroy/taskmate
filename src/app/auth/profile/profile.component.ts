// Profile page: update username / email, and change password

import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';

const MESSAGE_DURATION_MS = 4000;
const MIN_PASSWORD_LENGTH = 6;

@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  private readonly auth = inject(AuthService);

  username = '';
  email = '';

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  showPasswordSection = false;

  message = '';
  error = '';

  ngOnInit() {
    const user = this.auth.getUser();
    if (user) {
      this.username = user.username;
      this.email = user.email;
    }
  }

  updateProfile() {
    this.clearMessages();
    if (!this.username || !this.email) {
      this.error = 'Nom et email requis';
      return;
    }

    this.auth.updateUser(this.username, this.email).subscribe({
      next: (response) => this.showSuccess(response.message),
      error: (err: ApiError) =>
        (this.error = err.error || 'Erreur lors de la mise à jour du profil'),
    });
  }

  updatePassword() {
    this.clearMessages();
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.error = 'Tous les champs du mot de passe sont requis';
      return;
    }
    if (this.newPassword.length < MIN_PASSWORD_LENGTH) {
      this.error = `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères`;
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.auth.changePassword(this.oldPassword, this.newPassword).subscribe({
      next: (response) => {
        this.oldPassword = this.newPassword = this.confirmPassword = '';
        this.showPasswordSection = false;
        this.showSuccess(response.message);
      },
      error: (err: ApiError) =>
        (this.error = err.error || 'Erreur lors de la modification du mot de passe'),
    });
  }

  private clearMessages() {
    this.error = '';
    this.message = '';
  }

  private showSuccess(message: string) {
    this.message = message;
    setTimeout(() => (this.message = ''), MESSAGE_DURATION_MS);
  }
}
