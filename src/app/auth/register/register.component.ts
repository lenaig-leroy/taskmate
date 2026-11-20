// Formulaire d'inscription avec validation

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {
  // Injection de dépendances avec inject() (Angular 14+)
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  // Formulaire réactif avec validation personnalisée (passwordMatchValidator)
  registerForm: FormGroup;

  // État du toggle afficher/masquer les mots de passe
  showPassword = false;

  // Messages de feedback utilisateur
  message = ''; // Message de succès (vert)
  error = ''; // Message d'erreur (rouge)

  constructor() {
    // Initialisation du formulaire avec validateurs
    // username: requis, min 3, max 50 caractères
    // email: requis + format email valide
    // password: requis + minimum 6 caractères
    // confirmPassword: requis
    // Validateur personnalisé au niveau du formulaire pour vérifier la correspondance des mots de passe
    this.registerForm = this.fb.group(
      {
        username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  // Accès au contrôle username
  get username() {
    return this.registerForm.get('username');
  }

  // Accès au contrôle email
  get email() {
    return this.registerForm.get('email');
  }

  // Accès au contrôle password
  get password() {
    return this.registerForm.get('password');
  }

  // Accès au contrôle confirmPassword
  get confirmPassword() {
    return this.registerForm.get('confirmPassword');
  }

  // Validateur vérifiant que password et confirmPassword correspondent
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  // Toggle affichage password/confirmPassword
  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }

  // Soumet le formulaire d'inscription
  submit() {
    // Validation du formulaire
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched(); // Affiche les erreurs de validation
      return;
    }

    // Réinitialisation du message d'erreur
    this.error = '';
    const { username, email, password } = this.registerForm.value;

    // Appel à l'API d'inscription
    this.auth.register(username, email, password).subscribe({
      // Succès : affichage du message et redirection vers /tasks après 1.5 secondes
      next: () => {
        this.message = 'Inscription réussie ! Redirection...';
        this.error = '';
        setTimeout(() => {
          this.router.navigate(['/tasks']);
        }, 1500);
      },
      // Erreur : affichage du message d'erreur
      error: (err: ApiError) => {
        this.error = err.error || "Erreur lors de l'inscription";
        this.message = '';
      },
    });
  }
}
