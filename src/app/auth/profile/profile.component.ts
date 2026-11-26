// Profile page: update username / email, and change password

import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { AuthService } from '../auth.service';
import { ApiError } from '../../interceptors/error.interceptor';

const MESSAGE_DURATION_MS = 4000;

@Component({
  selector: 'app-profile',
  imports: [FormsModule, TranslatePipe, FaIconComponent],
  templateUrl: './profile.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  protected readonly icons = { expand: faChevronDown, collapse: faChevronUp };

  private readonly auth = inject(AuthService);

  protected readonly minPasswordLength = 6;

  username = '';
  email = '';

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  showPasswordSection = false;

  // Translation keys or API message, displayed with the translate pipe
  message = '';
  error = '';
  /** True while a request is pending: the submit buttons are disabled */
  submitting = false;

  ngOnInit() {
    const user = this.auth.getUser();
    if (user) {
      this.username = user.username;
      this.email = user.email;
    }
  }

  updateProfile() {
    if (this.submitting) return;
    this.clearMessages();
    if (!this.username || !this.email) {
      this.error = 'profile.errors.required';
      return;
    }

    this.submitting = true;
    this.auth
      .updateUser(this.username, this.email)
      .pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: () => this.showSuccess('profile.updated'),
        error: (err: ApiError) => (this.error = err.error || 'profile.errors.updateFailed'),
      });
  }

  updatePassword() {
    if (this.submitting) return;
    this.clearMessages();
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.error = 'profile.errors.allPasswordFields';
      return;
    }
    if (this.newPassword.length < this.minPasswordLength) {
      this.error = 'auth.errors.passwordMin';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.error = 'auth.errors.passwordMismatch';
      return;
    }

    this.submitting = true;
    this.auth
      .changePassword(this.oldPassword, this.newPassword)
      .pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: () => {
          this.oldPassword = this.newPassword = this.confirmPassword = '';
          this.showPasswordSection = false;
          this.showSuccess('profile.passwordChanged');
        },
        error: (err: ApiError) => (this.error = err.error || 'profile.errors.passwordFailed'),
      });
  }

  private clearMessages() {
    this.error = '';
    this.message = '';
  }

  private showSuccess(messageKey: string) {
    this.message = messageKey;
    setTimeout(() => (this.message = ''), MESSAGE_DURATION_MS);
  }
}
