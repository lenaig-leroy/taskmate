import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faCheck, faTriangleExclamation, faXmark } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-confirm-modal',
  imports: [TranslatePipe, FaIconComponent],
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['../modal.css', './confirm-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'onCancel()' },
})
export class ConfirmModalComponent implements AfterViewInit {
  protected readonly icons = { warning: faTriangleExclamation, close: faXmark };

  readonly title = input('common.confirm');
  readonly message = input('');
  readonly itemName = input<string>();
  readonly warningText = input('');
  readonly confirmText = input('common.confirm');
  readonly confirmIcon = input<IconDefinition>(faCheck);
  readonly cancelText = input('common.cancel');
  readonly isDanger = input(false);
  readonly busy = input(false);

  readonly confirm = output();
  readonly cancel = output();

  private readonly cancelButton = viewChild.required<ElementRef<HTMLButtonElement>>('cancelButton');

  ngAfterViewInit() {
    this.cancelButton().nativeElement.focus();
  }

  onCancel() {
    if (!this.busy()) this.cancel.emit();
  }

  onConfirm() {
    if (!this.busy()) this.confirm.emit();
  }
}
