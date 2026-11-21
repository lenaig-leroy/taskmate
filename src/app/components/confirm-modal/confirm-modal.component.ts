import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// Reusable confirmation dialog: the parent decides what happens on confirm or cancel.
// Every text input is a translation key.
@Component({
  selector: 'app-confirm-modal',
  imports: [TranslatePipe],
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.css'],
})
export class ConfirmModalComponent implements AfterViewInit {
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
