// Tasks page: filters, search, and the create / edit / delete modals

import { Component, HostListener, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { TaskFormComponent } from '../task-form/task-form.component';
import { TaskListComponent } from '../task-list/task-list.component';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal.component';
import { TASK_STATUSES, Task, TaskStatus } from '../../models/task';
import { TaskService } from '../../services/task.service';
import { ApiError } from '../../interceptors/error.interceptor';
import { LanguageService } from '../../services/language.service';

export type StatusFilter = 'all' | TaskStatus;

@Component({
  selector: 'app-task-manager',
  imports: [
    FormsModule,
    TranslatePipe,
    TaskFormComponent,
    TaskListComponent,
    ConfirmModalComponent,
  ],
  templateUrl: './task-manager.component.html',
  styleUrls: ['./task-manager.component.css'],
})
export class TaskManagerComponent {
  private readonly taskService = inject(TaskService);
  private readonly language = inject(LanguageService);

  protected readonly statusFilters: StatusFilter[] = ['all', ...TASK_STATUSES];

  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  filterStatus: StatusFilter = 'all';
  searchText = '';

  showModal = false;
  taskToEdit?: Task;
  showDeleteModal = false;
  taskToDelete?: Task;

  // True while a request is pending: buttons are disabled to prevent double submissions
  saving = false;
  deleting = false;

  // Element focused before a modal opened, focused again when it closes (keyboard users)
  private focusBeforeModal: HTMLElement | null = null;

  // Page-level error (loading, deleting, toggling) and modal error (creating, editing).
  // Both hold a translation key or an API message, displayed with the translate pipe.
  errorMessage = '';
  formError = '';

  constructor() {
    this.loadTasks();
  }

  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.applyFilter();
      },
      error: (err: ApiError) => this.showError(err, 'tasks.errors.load'),
    });
  }

  applyFilter() {
    const search = this.searchText.toLowerCase();
    this.filteredTasks = this.tasks.filter(
      (task) =>
        (this.filterStatus === 'all' || task.status === this.filterStatus) &&
        task.title.toLowerCase().includes(search)
    );
  }

  // Plural rules differ by language: French uses the singular for 0 ("0 tâche"), English doesn't
  taskCountKey(): string {
    const rule = new Intl.PluralRules(this.language.current()).select(this.filteredTasks.length);
    return rule === 'one' ? 'tasks.count.one' : 'tasks.count.other';
  }

  onFilterChange(status: StatusFilter) {
    this.filterStatus = status;
    this.applyFilter();
  }

  onSearchChange(text: string) {
    this.searchText = text;
    this.applyFilter();
  }

  // On error, the modal stays open so the user doesn't lose their input
  onTaskAdded(task: Task) {
    this.saveTask(this.taskService.createTask(task), 'tasks.errors.create');
  }

  onTaskModified(task: Task) {
    this.saveTask(this.taskService.updateTask(task), 'tasks.errors.update');
  }

  private saveTask(request: Observable<Task>, errorKey: string) {
    if (this.saving) return;
    this.saving = true;
    this.formError = '';

    request.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.loadTasks();
        this.closeModal();
      },
      error: (err: ApiError) => (this.formError = err.error || errorKey),
    });
  }

  onDelete(task: Task) {
    this.rememberFocus();
    this.taskToDelete = task;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    const id = this.taskToDelete?.id;
    if (id === undefined || this.deleting) return;
    this.deleting = true;

    this.taskService
      .deleteTask(id)
      .pipe(finalize(() => (this.deleting = false)))
      .subscribe({
        next: () => {
          this.loadTasks();
          this.closeDeleteModal();
        },
        error: (err: ApiError) => {
          this.closeDeleteModal();
          this.showError(err, 'tasks.errors.delete');
        },
      });
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.taskToDelete = undefined;
    this.restoreFocus();
  }

  // Optimistic update: the checkbox changes right away and is rolled back if the API fails
  onToggle(updatedTask: Task) {
    const previousTask = this.tasks.find((t) => t.id === updatedTask.id);
    this.replaceTask(updatedTask);

    this.taskService.updateTask(updatedTask).subscribe({
      next: (savedTask) => this.replaceTask(savedTask),
      error: (err: ApiError) => {
        if (previousTask) this.replaceTask(previousTask);
        this.showError(err, 'tasks.errors.toggle');
      },
    });
  }

  openAddModal() {
    this.openModal(undefined);
  }

  openEditModal(task: Task) {
    this.openModal(task);
  }

  closeModal() {
    this.showModal = false;
    this.formError = '';
    this.restoreFocus();
  }

  // Escape or a click on the overlay closes the task modal, unless a save is pending.
  // (The delete dialog handles Escape itself.)
  @HostListener('document:keydown.escape')
  requestCloseModal() {
    if (this.showModal && !this.saving) this.closeModal();
  }

  private openModal(task: Task | undefined) {
    this.rememberFocus();
    this.taskToEdit = task;
    this.formError = '';
    this.showModal = true;
  }

  private rememberFocus() {
    this.focusBeforeModal = document.activeElement as HTMLElement | null;
  }

  private restoreFocus() {
    this.focusBeforeModal?.focus();
    this.focusBeforeModal = null;
  }

  clearError() {
    this.errorMessage = '';
  }

  private showError(err: ApiError, fallback: string) {
    this.errorMessage = err.error || fallback;
  }

  // Replaces a task without mutating the array, then re-applies the filters
  private replaceTask(task: Task) {
    this.tasks = this.tasks.map((t) => (t.id === task.id ? task : t));
    this.applyFilter();
  }
}
