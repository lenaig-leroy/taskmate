import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, FaIconComponent],
  templateUrl: './login.component.html',
  styleUrls: ['../auth-form.css', './login.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  protected readonly icons = { show: faEye, hide: faEyeSlash };

  // Online demo: account shown on the page, sign-up closed
  protected readonly demoAccount = environment.demoAccount;

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  loginForm = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly error = signal('');
  readonly showPassword = signal(false);
  readonly submitting = signal(false);

  constructor() {
    if (inject(ActivatedRoute).snapshot.queryParamMap.has('sessionExpired')) {
      this.error.set('login.sessionExpired');
    }
  }

  get email() {
    return this.loginForm.controls.email;
  }

  get password() {
    return this.loginForm.controls.password;
  }

  useDemoAccount() {
    if (this.demoAccount) this.loginForm.setValue(this.demoAccount);
  }

  submit() {
    if (this.submitting()) return;
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.error.set('');
    this.submitting.set(true);
    const { email, password } = this.loginForm.getRawValue();

    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err: ApiError) => {
        this.submitting.set(false);
        this.error.set(err.error || 'login.failed');
        this.loginForm.controls.password.reset();
      },
    });
  }
}
