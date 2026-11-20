// Create or edit a task: edit mode when taskToEdit is set

import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task } from '../../models/task';

const emptyTask = (): Task => ({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
});

@Component({
  selector: 'app-task-form',
  imports: [FormsModule],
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

  task: Task = emptyTask();
  errorMessage = '';

  ngOnChanges(changes: SimpleChanges) {
    // A new server error must not wipe out what the user typed
    if (!changes['taskToEdit']) return;

    // Work on a copy: the task shown in the list only changes once the API confirms
    this.task = this.taskToEdit ? { ...this.taskToEdit } : emptyTask();
  }

  onSubmit() {
    if (!this.task.title.trim()) {
      this.errorMessage = 'Le titre est obligatoire';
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
