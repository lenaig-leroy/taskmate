import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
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
  styleUrls: ['./task-form.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFormComponent implements AfterViewInit {
  readonly taskToEdit = input<Task>();
  readonly serverError = input('');
  readonly saving = input(false);

  readonly taskAdded = output<Task>();
  readonly taskModified = output<Task>();
  readonly cancelForm = output();

  protected readonly statuses = TASK_STATUSES;
  protected readonly priorities = TASK_PRIORITIES;

  private readonly titleInput = viewChild.required<ElementRef<HTMLInputElement>>('titleInput');

  readonly task = linkedSignal(() => {
    const toEdit = this.taskToEdit();
    return toEdit ? { ...toEdit } : emptyTask();
  });

  readonly errorMessage = signal('');

  ngAfterViewInit() {
    this.titleInput().nativeElement.focus();
  }

  onSubmit() {
    if (this.saving()) return;
    if (!this.task().title.trim()) {
      this.errorMessage.set('task.form.titleRequired');
      return;
    }
    this.errorMessage.set('');

    if (this.taskToEdit()) {
      this.taskModified.emit(this.task());
    } else {
      this.taskAdded.emit(this.task());
    }
  }
}
