// Affiche la liste des tâches sous forme de cartes
// Checkbox, badges priorité/statut, boutons modifier/supprimer

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task } from '../../models/task';
import { NgClass, DatePipe } from '@angular/common';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [NgClass, DatePipe],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css'],
})
export class TaskListComponent {
  // Tableau des tâches à afficher
  @Input() tasks: Task[] = [];

  // Événement lors du clic sur Supprimer
  @Output() deleteTask = new EventEmitter<Task>();

  // Événement lors du clic sur Modifier
  @Output() editTask = new EventEmitter<Task>();

  // Événement lors du changement de checkbox
  @Output() toggleTask = new EventEmitter<Task>();

  // Supprime une tâche
  onDelete(task: Task) {
    this.deleteTask.emit(task);
  }

  // Modifie une tâche
  onEdit(task: Task) {
    this.editTask.emit(task);
  }

  // Toggle le statut de la tâche
  onToggle(task: Task) {
    task.status = task.status === 'à faire' ? 'faite' : 'à faire';
    this.toggleTask.emit(task);
  }
}
