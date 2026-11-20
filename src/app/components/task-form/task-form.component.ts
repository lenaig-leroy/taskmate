// Create or edit a task: edit mode when taskToEdit is set

import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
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
  styleUrls: ['./task-form.component.css'],
})
export class TaskFormComponent implements OnChanges {
  @Input() taskToEdit?: Task;
  /** Error returned by the API, shown under the form */
  @Input() serverError = '';

  @Output() taskAdded = new EventEmitter<Task>();
  @Output() taskModified = new EventEmitter<Task>();
  @Output() cancelForm = new EventEmitter<void>();

  protected readonly statuses = TASK_STATUSES;
  protected readonly priorities = TASK_PRIORITIES;

  task: Task = emptyTask();
  /** Translation key of the local validation error */
  errorMessage = '';

  ngOnChanges(changes: SimpleChanges) {
    // A new server error must not wipe out what the user typed
    if (!changes['taskToEdit']) return;

    // Work on a copy: the task shown in the list only changes once the API confirms
    this.task = this.taskToEdit ? { ...this.taskToEdit } : emptyTask();
  }

  onSubmit() {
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
