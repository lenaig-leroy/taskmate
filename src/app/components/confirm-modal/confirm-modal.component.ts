import { Component, EventEmitter, Input, Output } from '@angular/core';

// Reusable confirmation dialog: the parent decides what happens on confirm or cancel
@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.css'],
})
export class ConfirmModalComponent {
  @Input() title = 'Confirmation';
  @Input() message = 'Êtes-vous sûr de vouloir continuer ?';
  /** Name of the item concerned, highlighted under the message */
  @Input() itemName?: string;
  @Input() warningText = 'Cette action est irréversible.';
  @Input() confirmText = 'Confirmer';
  /** Font Awesome icon of the confirm button, e.g. 'fa-trash' */
  @Input() confirmIcon = 'fa-check';
  @Input() cancelText = 'Annuler';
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
