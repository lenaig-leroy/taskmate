import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCalendar } from '@fortawesome/free-regular-svg-icons';
import { faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';
import { Task } from '../../models/task';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-task-list',
  imports: [NgClass, DatePipe, TranslatePipe, FaIconComponent],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskListComponent {
  protected readonly icons = { dueDate: faCalendar, edit: faPen, delete: faTrash };

  protected readonly language = inject(LanguageService);

  readonly tasks = input<Task[]>([]);

  readonly deleteTask = output<Task>();
  readonly editTask = output<Task>();
  readonly toggleTask = output<Task>();

  onToggle(task: Task) {
    this.toggleTask.emit({ ...task, status: task.status === 'todo' ? 'done' : 'todo' });
  }
}
