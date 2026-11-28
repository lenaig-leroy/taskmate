// Profile page: update username / email, and change password

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';
import { environment } from '../../../environments/environment';

const MESSAGE_DURATION_MS = 4000;

@Component({
  selector: 'app-profile',
  imports: [FormsModule, TranslatePipe, FaIconComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  protected readonly icons = { expand: faChevronDown, collapse: faChevronUp };

  private readonly auth = inject(AuthService);

  protected readonly minPasswordLength = 6;
  // Online demo: the shared demo account can't be renamed nor get a new password
  protected readonly locked = !!environment.demoAccount;

  // Form fields (ngModel), filled with the current profile
  username = this.auth.user()?.username ?? '';
  email = this.auth.user()?.email ?? '';

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  readonly showPasswordSection = signal(false);

  // Translation keys or API message, displayed with the translate pipe
  readonly message = signal('');
  readonly error = signal('');
  /** True while a request is pending: the submit buttons are disabled */
  readonly submitting = signal(false);

  updateProfile() {
    if (this.submitting()) return;
    this.clearMessages();
    if (!this.username || !this.email) {
      this.error.set('profile.errors.required');
      return;
    }

    this.submitting.set(true);
    this.auth
      .updateUser(this.username, this.email)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => this.showSuccess('profile.updated'),
        error: (err: ApiError) => this.error.set(err.error || 'profile.errors.updateFailed'),
      });
  }

  updatePassword() {
    if (this.submitting()) return;
    this.clearMessages();
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.error.set('profile.errors.allPasswordFields');
      return;
    }
    if (this.newPassword.length < this.minPasswordLength) {
      this.error.set('auth.errors.passwordMin');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.error.set('auth.errors.passwordMismatch');
      return;
    }

    this.submitting.set(true);
    this.auth
      .changePassword(this.oldPassword, this.newPassword)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          this.oldPassword = this.newPassword = this.confirmPassword = '';
          this.showPasswordSection.set(false);
          this.showSuccess('profile.passwordChanged');
        },
        error: (err: ApiError) => this.error.set(err.error || 'profile.errors.passwordFailed'),
      });
  }

  private clearMessages() {
    this.error.set('');
    this.message.set('');
  }

  private showSuccess(messageKey: string) {
    this.message.set(messageKey);
    setTimeout(() => this.message.set(''), MESSAGE_DURATION_MS);
  }
}
