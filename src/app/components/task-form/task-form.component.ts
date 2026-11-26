// Create or edit a task: edit mode when taskToEdit is set

import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { TASK_PRIORITIES, TASK_STATUSES, Task } from '../../models/task';

const emptyTask = (): Task => ({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
});

@Component({
  selector: 'app-task-form',
  imports: [FormsModule, TranslatePipe],
  templateUrl: './task-form.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./task-form.component.css'],
})
export class TaskFormComponent implements OnChanges, AfterViewInit {
  @Input() taskToEdit?: Task;
  /** Error returned by the API, shown under the form */
  @Input() serverError = '';
  /** True while the parent is saving: the buttons are disabled */
  @Input() saving = false;

  @Output() taskAdded = new EventEmitter<Task>();
  @Output() taskModified = new EventEmitter<Task>();
  @Output() cancelForm = new EventEmitter<void>();

  protected readonly statuses = TASK_STATUSES;
  protected readonly priorities = TASK_PRIORITIES;

  private readonly titleInput = viewChild.required<ElementRef<HTMLInputElement>>('titleInput');

  task: Task = emptyTask();
  /** Translation key of the local validation error */
  errorMessage = '';

  ngOnChanges(changes: SimpleChanges) {
    // A new server error must not wipe out what the user typed
    if (!changes['taskToEdit']) return;

    // Work on a copy: the task shown in the list only changes once the API confirms
    this.task = this.taskToEdit ? { ...this.taskToEdit } : emptyTask();
  }

  // The form opens in a modal: the title field gets the focus right away
  ngAfterViewInit() {
    this.titleInput().nativeElement.focus();
  }

  onSubmit() {
    if (this.saving) return;
    if (!this.task.title.trim()) {
      this.errorMessage = 'task.form.titleRequired';
      return;
    }
    this.errorMessage = '';

    // No reset here: if the API call fails, the input is kept.
    // The form is recreated every time the modal opens.
    if (this.taskToEdit) {
      this.taskModified.emit(this.task);
    } else {
      this.taskAdded.emit(this.task);
    }
  }

  onCancel() {
    this.cancelForm.emit();
  }
}
