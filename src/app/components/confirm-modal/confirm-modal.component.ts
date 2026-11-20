import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// Reusable confirmation dialog: the parent decides what happens on confirm or cancel.
// Every text input is a translation key.
@Component({
  selector: 'app-confirm-modal',
  imports: [TranslatePipe],
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.css'],
})
export class ConfirmModalComponent {
  @Input() title = 'common.confirm';
  @Input() message = '';
  /** Name of the item concerned (user data, not translated), highlighted under the message */
  @Input() itemName?: string;
  @Input() warningText = '';
  @Input() confirmText = 'common.confirm';
  /** Font Awesome icon of the confirm button, e.g. 'fa-trash' */
  @Input() confirmIcon = 'fa-check';
  @Input() cancelText = 'common.cancel';
  /** Red confirm button for destructive actions */
  @Input() isDanger = false;

  @Output() confirm = new EventEmitter<void>();
  /** Emitted by the cancel button, the close button and a click on the overlay */
  @Output() cancel = new EventEmitter<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}
