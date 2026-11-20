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
import { ApiError } from '../../interceptors/error.interceptor';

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
  // Erreur affichée sur la page (chargement, suppression, changement de statut)
  errorMessage = '';
  // Erreur affichée dans la modale (création, modification)
  formError = '';
  private taskService = inject(TaskService);

  // Charge les tâches au démarrage
  constructor() {
    this.loadTasks();
  }

  // Charge toutes les tâches et applique les filtres
  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks = data;
        this.applyFilter();
      },
      error: (err: ApiError) => this.showError(err, 'Impossible de charger les tâches'),
    });
  }

  // Ferme le message d'erreur de la page
  clearError() {
    this.errorMessage = '';
  }

  // Affiche le message renvoyé par l'errorInterceptor, ou un message par défaut
  private showError(err: ApiError, fallback: string) {
    this.errorMessage = err.error || fallback;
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
  // En cas d'erreur, la modale reste ouverte pour ne pas perdre la saisie
  onTaskAdded(task: Task) {
    this.formError = '';
    this.taskService.createTask(task).subscribe({
      next: () => {
        this.loadTasks(); // Rechargement pour obtenir l'ID généré par le backend
        this.closeModal();
      },
      error: (err: ApiError) => (this.formError = err.error || 'Impossible de créer la tâche'),
    });
  }

  // Modifie une tâche existante
  onTaskModified(task: Task) {
    this.formError = '';
    this.taskService.updateTask(task).subscribe({
      next: () => {
        this.loadTasks();
        this.closeModal();
      },
      error: (err: ApiError) => (this.formError = err.error || 'Impossible de modifier la tâche'),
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
      this.taskService.deleteTask(this.taskToDelete.id).subscribe({
        next: () => {
          this.loadTasks();
          this.closeDeleteModal();
        },
        error: (err: ApiError) => {
          this.closeDeleteModal();
          this.showError(err, 'Impossible de supprimer la tâche');
        },
      });
    }
  }

  // Ferme la modale de suppression
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.taskToDelete = undefined;
  }

  // Change le statut d'une tâche (mise à jour optimiste) :
  // l'affichage change tout de suite, et revient en arrière si l'API échoue
  onToggle(updatedTask: Task) {
    const previousTask = this.tasks.find((t) => t.id === updatedTask.id);
    this.replaceTask(updatedTask);

    this.taskService.updateTask(updatedTask).subscribe({
      next: (savedTask) => this.replaceTask(savedTask),
      error: (err: ApiError) => {
        if (previousTask) this.replaceTask(previousTask);
        this.showError(err, 'Impossible de modifier le statut de la tâche');
      },
    });
  }

  // Remplace une tâche dans la liste (sans la muter) puis réapplique les filtres
  private replaceTask(task: Task) {
    this.tasks = this.tasks.map((t) => (t.id === task.id ? task : t));
    this.applyFilter();
  }

  // Ouvre la modale de création
  openAddModal() {
    this.taskToEdit = undefined;
    this.formError = '';
    this.showModal = true;
  }

  // Ouvre la modale d'édition
  openEditModal(task: Task) {
    this.taskToEdit = task;
    this.formError = '';
    this.showModal = true;
  }

  // Ferme la modale de formulaire
  closeModal() {
    this.showModal = false;
    this.formError = '';
  }
}
