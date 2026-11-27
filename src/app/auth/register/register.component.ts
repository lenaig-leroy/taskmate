import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';

// Form-level validator: password and confirmPassword must match
const passwordsMatch = (form: AbstractControl): ValidationErrors | null =>
  form.get('password')?.value === form.get('confirmPassword')?.value
    ? null
    : { passwordMismatch: true };

const REDIRECT_DELAY_MS = 1500;

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, FaIconComponent],
  templateUrl: './register.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['../auth-form.css', './register.component.css'],
})
export class RegisterComponent {
  protected readonly icons = { show: faEye, hide: faEyeSlash };

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  registerForm = inject(FormBuilder).nonNullable.group(
    {
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch }
  );

  showPassword = false;
  // Translation keys or API message, displayed with the translate pipe
  message = '';
  error = '';
  /** True while the request is pending, and during the redirect after success */
  submitting = false;

  get username() {
    return this.registerForm.controls.username;
  }

  get email() {
    return this.registerForm.controls.email;
  }

  get password() {
    return this.registerForm.controls.password;
  }

  get confirmPassword() {
    return this.registerForm.controls.confirmPassword;
  }

  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }

  submit() {
    if (this.submitting) return;
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched(); // Shows the validation errors
      return;
    }

    this.error = '';
    this.submitting = true;
    const { username, email, password } = this.registerForm.getRawValue();

    this.auth.register(username, email, password).subscribe({
      next: () => {
        this.message = 'register.success';
        setTimeout(() => this.router.navigate(['/tasks']), REDIRECT_DELAY_MS);
      },
      error: (err: ApiError) => {
        this.submitting = false;
        this.error = err.error || 'register.failed';
        this.message = '';
      },
    });
  }
}
