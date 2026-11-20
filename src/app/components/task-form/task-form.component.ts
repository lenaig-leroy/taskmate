// Formulaire réutilisable pour créer ou éditer une tâche
// Mode déterminé par taskToEdit (undefined = création)

import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task } from '../../models/task';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css'],
})
export class TaskFormComponent implements OnChanges {
  // Tâche à éditer (undefined = mode création)
  @Input() taskToEdit?: Task;

  // Erreur renvoyée par l'API (affichée sous le formulaire)
  @Input() serverError = '';

  // Événement lors de la création d'une tâche
  @Output() taskAdded = new EventEmitter<Task>();

  // Événement lors de la modification d'une tâche
  @Output() taskModified = new EventEmitter<Task>();

  // Événement lors de l'annulation du formulaire
  @Output() cancelForm = new EventEmitter<void>();

  // Objet Task lié au formulaire
  task: Task = {
    title: '',
    description: '',
    status: 'à faire',
    priority: 'moyenne',
    dueDate: '',
  };

  // Message d'erreur de validation
  errorMessage = '';

  // Charge les données de taskToEdit si défini
  ngOnChanges(changes: SimpleChanges) {
    // Une nouvelle erreur serveur ne doit pas effacer la saisie en cours
    if (!changes['taskToEdit']) return;

    if (this.taskToEdit) {
      this.task = { ...this.taskToEdit }; // Copie de l'objet pour éviter la mutation directe
    } else {
      this.resetForm();
    }
  }

  // Soumet le formulaire (création ou édition)
  onSubmit() {
    // Validation: le titre est obligatoire
    if (!this.task.title) {
      this.errorMessage = 'Le titre est obligatoire';
      return;
    }

    this.errorMessage = '';

    // Émission de l'événement approprié selon le mode.
    // Pas de réinitialisation ici : si l'API échoue, la saisie est conservée.
    // Le formulaire est recréé à chaque ouverture de la modale.
    if (this.taskToEdit) {
      this.taskModified.emit(this.task); // Mode édition
    } else {
      this.taskAdded.emit(this.task); // Mode création
    }
  }

  // Annule le formulaire
  onCancel() {
    this.resetForm();
    this.errorMessage = '';
    this.cancelForm.emit();
  }

  // Réinitialise le formulaire
  private resetForm() {
    this.task = {
      title: '',
      description: '',
      status: 'à faire',
      priority: 'moyenne',
      dueDate: '',
    };
  }
}
