import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { Task, TaskPriority, TaskStatus } from '../../models/task';

@Component({
  selector: 'app-task-list',
  imports: [NgClass, DatePipe],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css'],
})
export class TaskListComponent {
  // Badge labels (the API sends raw values such as 'todo' or 'high')
  readonly statusLabels: Record<TaskStatus, string> = {
    todo: 'À faire',
    done: 'Faite',
  };
  readonly priorityLabels: Record<TaskPriority, string> = {
    low: 'Basse',
    medium: 'Moyenne',
    high: 'Haute',
  };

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
