// Formulaire de connexion avec validation

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  // Injection de dépendances avec inject()
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  // Formulaire réactif avec validation
  loginForm: FormGroup;

  // Message d'erreur affiché si la connexion échoue
  error = '';

  // État du toggle afficher/masquer le mot de passe
  showPassword = false;

  constructor() {
    // Initialisation du formulaire avec validateurs
    // email: requis + format email valide
    // password: requis + minimum 6 caractères
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    // Redirection depuis l'errorInterceptor après expiration de la session
    if (inject(ActivatedRoute).snapshot.queryParamMap.has('sessionExpired')) {
      this.error = 'Votre session a expiré, veuillez vous reconnecter.';
    }
  }

  // Accès au contrôle email
  get email() {
    return this.loginForm.get('email');
  }

  // Accès au contrôle password
  get password() {
    return this.loginForm.get('password');
  }

  // Toggle affichage password
  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }

  // Soumet le formulaire de connexion
  submit() {
    // Validation du formulaire
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched(); // Affiche les erreurs de validation
      return;
    }

    // Réinitialisation du message d'erreur
    this.error = '';
    const { email, password } = this.loginForm.value;

    // Appel à l'API de connexion
    this.auth.login(email, password).subscribe({
      // Succès : redirection vers la page des tâches
      next: () => {
        this.loginForm.reset();
        this.router.navigate(['/tasks']);
      },
      // Erreur : affichage du message d'erreur et réinitialisation du mot de passe
      error: (err: ApiError) => {
        this.error = err.error || 'Email ou mot de passe incorrect';
        this.loginForm.patchValue({ password: '' }); // Vide le champ mot de passe
      },
    });
  }
}
