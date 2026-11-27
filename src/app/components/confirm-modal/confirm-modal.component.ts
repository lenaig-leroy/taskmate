import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faCheck, faTriangleExclamation, faXmark } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';

// Reusable confirmation dialog: the parent decides what happens on confirm or cancel.
// Every text input is a translation key.
@Component({
  selector: 'app-confirm-modal',
  imports: [TranslatePipe, FaIconComponent],
  templateUrl: './confirm-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['../modal.css', './confirm-modal.component.css'],
})
export class ConfirmModalComponent implements AfterViewInit {
  protected readonly icons = { warning: faTriangleExclamation, close: faXmark };

  @Input() title = 'common.confirm';
  @Input() message = '';
  /** Name of the item concerned (user data, not translated), highlighted under the message */
  @Input() itemName?: string;
  @Input() warningText = '';
  @Input() confirmText = 'common.confirm';
  /** Icon of the confirm button, e.g. faTrash */
  @Input() confirmIcon: IconDefinition = faCheck;
  @Input() cancelText = 'common.cancel';
  /** Red confirm button for destructive actions */
  @Input() isDanger = false;
  /** True while the parent processes the confirmation: the buttons are disabled */
  @Input() busy = false;

  @Output() confirm = new EventEmitter<void>();
  /** Emitted by the cancel button, the close button, Escape and a click on the overlay */
  @Output() cancel = new EventEmitter<void>();

  private readonly cancelButton = viewChild.required<ElementRef<HTMLButtonElement>>('cancelButton');

  // The safe choice gets the focus: pressing Enter by reflex does not delete anything
  ngAfterViewInit() {
    this.cancelButton().nativeElement.focus();
  }

  @HostListener('document:keydown.escape')
  onCancel() {
    if (!this.busy) this.cancel.emit();
  }

  onConfirm() {
    if (!this.busy) this.confirm.emit();
  }
}
