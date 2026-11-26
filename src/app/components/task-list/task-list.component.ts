import {
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./task-list.component.css'],
})
export class TaskListComponent {
  protected readonly icons = { dueDate: faCalendar, edit: faPen, delete: faTrash };

  // Used by the date pipe: due dates follow the UI language (e.g. "Nov 21, 2026" / "21 nov. 2026")
  protected readonly language = inject(LanguageService);

  @Input() tasks: Task[] = [];

  @Output() deleteTask = new EventEmitter<Task>();
  @Output() editTask = new EventEmitter<Task>();
  @Output() toggleTask = new EventEmitter<Task>();

  onDelete(task: Task) {
    this.deleteTask.emit(task);
  }

  onEdit(task: Task) {
    this.editTask.emit(task);
  }

  // Emits a copy with the opposite status: the @Input is never mutated, the parent owns the state
  onToggle(task: Task) {
    this.toggleTask.emit({ ...task, status: task.status === 'todo' ? 'done' : 'todo' });
  }
}
