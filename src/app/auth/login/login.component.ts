import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, FaIconComponent],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['../auth-form.css', './login.component.css'],
})
export class LoginComponent {
  protected readonly icons = { show: faEye, hide: faEyeSlash };

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  loginForm = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  /** Translation key or API message */
  error = '';
  showPassword = false;
  /** True while the request is pending: the button is disabled */
  submitting = false;

  constructor() {
    // Set by the errorInterceptor when the session has expired
    if (inject(ActivatedRoute).snapshot.queryParamMap.has('sessionExpired')) {
      this.error = 'login.sessionExpired';
    }
  }

  get email() {
    return this.loginForm.controls.email;
  }

  get password() {
    return this.loginForm.controls.password;
  }

  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }

  submit() {
    if (this.submitting) return;
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched(); // Shows the validation errors
      return;
    }

    this.error = '';
    this.submitting = true;
    const { email, password } = this.loginForm.getRawValue();

    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err: ApiError) => {
        this.submitting = false;
        this.error = err.error || 'login.failed';
        this.loginForm.controls.password.reset();
      },
    });
  }
}
