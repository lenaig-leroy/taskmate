import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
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

const passwordsMatch = (form: AbstractControl): ValidationErrors | null =>
  form.get('password')?.value === form.get('confirmPassword')?.value
    ? null
    : { passwordMismatch: true };

const REDIRECT_DELAY_MS = 1500;

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, FaIconComponent],
  templateUrl: './register.component.html',
  styleUrls: ['../auth-form.css', './register.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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

  readonly showPassword = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly submitting = signal(false);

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

  submit() {
    if (this.submitting()) return;
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.error.set('');
    this.submitting.set(true);
    const { username, email, password } = this.registerForm.getRawValue();

    this.auth.register(username, email, password).subscribe({
      next: () => {
        this.message.set('register.success');
        setTimeout(() => this.router.navigate(['/tasks']), REDIRECT_DELAY_MS);
      },
      error: (err: ApiError) => {
        this.submitting.set(false);
        this.error.set(err.error || 'register.failed');
        this.message.set('');
      },
    });
  }
}
