// Page principale de gestion des tâches
// Filtrage, recherche, création/édition/suppression via modales

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskFormComponent } from '../task-form/task-form.component';
import { TaskListComponent } from '../task-list/task-list.component';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal.component';
import { Task } from '../../models/task';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskFormComponent, TaskListComponent, ConfirmModalComponent],
  templateUrl: './task-manager.component.html',
  styleUrls: ['./task-manager.component.css'],
})
export class TaskManagerComponent {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  taskToEdit?: Task;
  showModal = false;
  showDeleteModal = false;
  taskToDelete?: Task;
  filterStatus: 'toutes' | 'à faire' | 'faite' = 'toutes';
  searchText: string = '';
  private taskService = inject(TaskService);

  // Charge les tâches au démarrage
  constructor() {
    this.loadTasks();
  }

  // Charge toutes les tâches et applique les filtres
  loadTasks() {
    this.taskService.getTasks().subscribe((data) => {
      this.tasks = data;
      this.applyFilter();
    });
  }

  // Récupère une tâche par son ID
  getTaskById(id: number) {
    this.taskService.getTaskById(id).subscribe(() => {
    });
  }

  // Applique les filtres sur les tâches
  applyFilter() {
    this.filteredTasks = this.tasks.filter((task) => {
      // Filtre par statut
      const matchesStatus = this.filterStatus === 'toutes' || task.status === this.filterStatus;
      // Filtre par recherche textuelle (insensible à la casse)
      const matchesSearch = task.title.toLowerCase().includes(this.searchText.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }

  // Change le filtre de statut
  onFilterChange(status: 'toutes' | 'à faire' | 'faite') {
    this.filterStatus = status;
    this.applyFilter();
  }

  // Change le texte de recherche
  onSearchChange(text: string) {
    this.searchText = text;
    this.applyFilter();
  }

  // Ajoute une nouvelle tâche
  onTaskAdded(task: Task) {
    this.taskService.createTask(task).subscribe(() => {
      this.loadTasks(); // Rechargement pour obtenir l'ID généré par le backend
      this.closeModal();
    });
  }

  // Modifie une tâche existante
  onTaskModified(task: Task) {
    this.taskService.updateTask(task).subscribe(() => {
      this.loadTasks();
      this.closeModal();
    });
  }

  // Prépare la suppression d'une tâche
  onDelete(task: Task) {
    this.taskToDelete = task;
    this.showDeleteModal = true;
  }

  // Confirme la suppression de la tâche
  confirmDelete() {
    if (this.taskToDelete?.id !== undefined) {
      this.taskService.deleteTask(this.taskToDelete.id).subscribe(() => {
        this.loadTasks();
        this.closeDeleteModal();
      });
    }
  }

  // Ferme la modale de suppression
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.taskToDelete = undefined;
  }

  // Toggle le statut d'une tâche
  onToggle(task: Task) {
    this.taskService.updateTask(task).subscribe(() => this.loadTasks());
  }

  // Ouvre la modale de création
  openAddModal() {
    this.taskToEdit = undefined;
    this.showModal = true;
  }

  // Ouvre la modale d'édition
  openEditModal(task: Task) {
    this.taskToEdit = task;
    this.showModal = true;
  }

  // Ferme la modale de formulaire
  closeModal() {
    this.showModal = false;
  }
}
