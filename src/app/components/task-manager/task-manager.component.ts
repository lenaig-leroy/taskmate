import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faFolderOpen } from '@fortawesome/free-regular-svg-icons';
import {
  faCircleExclamation,
  faMagnifyingGlass,
  faPlus,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { TranslatePipe } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';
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
    FaIconComponent,
  ],
  templateUrl: './task-manager.component.html',
  styleUrls: ['../modal.css', './task-manager.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'requestCloseModal()' },
})
export class TaskManagerComponent {
  protected readonly icons = {
    add: faPlus,
    error: faCircleExclamation,
    search: faMagnifyingGlass,
    empty: faFolderOpen,
    close: faXmark,
    delete: faTrash,
  };

  private readonly taskService = inject(TaskService);
  private readonly language = inject(LanguageService);

  protected readonly statusFilters: StatusFilter[] = ['all', ...TASK_STATUSES];

  readonly tasks = signal<Task[]>([]);
  readonly filterStatus = signal<StatusFilter>('all');
  readonly searchText = signal('');

  readonly filteredTasks = computed(() => {
    const status = this.filterStatus();
    const search = this.searchText().toLowerCase();
    return this.tasks().filter(
      (task) =>
        (status === 'all' || task.status === status) && task.title.toLowerCase().includes(search)
    );
  });

  readonly taskCountKey = computed(() => {
    const rule = new Intl.PluralRules(this.language.current()).select(this.filteredTasks().length);
    return rule === 'one' ? 'tasks.count.one' : 'tasks.count.other';
  });

  readonly showModal = signal(false);
  readonly taskToEdit = signal<Task | undefined>(undefined);
  readonly taskToDelete = signal<Task | undefined>(undefined);

  readonly saving = signal(false);
  readonly deleting = signal(false);

  readonly errorMessage = signal('');
  readonly formError = signal('');

  private focusBeforeModal: HTMLElement | null = null;

  constructor() {
    this.taskService.getTasks().subscribe({
      next: (tasks) => this.tasks.set(tasks),
      error: (err: ApiError) => this.showError(err, 'tasks.errors.load'),
    });
  }

  onTaskAdded(task: Task) {
    this.saveTask(this.taskService.createTask(task), 'tasks.errors.create', (created) =>
      this.tasks.update((tasks) => [created, ...tasks])
    );
  }

  onTaskModified(task: Task) {
    this.saveTask(this.taskService.updateTask(task), 'tasks.errors.update', (updated) =>
      this.replaceTask(updated)
    );
  }

  private saveTask(request: Observable<Task>, errorKey: string, onSaved: (task: Task) => void) {
    if (this.saving()) return;
    this.saving.set(true);
    this.formError.set('');

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (saved) => {
        onSaved(saved);
        this.closeModal();
      },
      error: (err: ApiError) => this.formError.set(err.error || errorKey),
    });
  }

  onDelete(task: Task) {
    this.rememberFocus();
    this.taskToDelete.set(task);
  }

  confirmDelete() {
    const id = this.taskToDelete()?.id;
    if (id === undefined || this.deleting()) return;
    this.deleting.set(true);

    this.taskService
      .deleteTask(id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.tasks.update((tasks) => tasks.filter((t) => t.id !== id));
          this.closeDeleteModal();
        },
        error: (err: ApiError) => {
          this.closeDeleteModal();
          this.showError(err, 'tasks.errors.delete');
        },
      });
  }

  closeDeleteModal() {
    this.taskToDelete.set(undefined);
    this.restoreFocus();
  }

  onToggle(updatedTask: Task) {
    const previousTask = this.tasks().find((t) => t.id === updatedTask.id);
    this.replaceTask(updatedTask);

    this.taskService.updateTask(updatedTask).subscribe({
      next: (savedTask) => this.replaceTask(savedTask),
      error: (err: ApiError) => {
        if (previousTask) this.replaceTask(previousTask);
        this.showError(err, 'tasks.errors.toggle');
      },
    });
  }

  openModal(task?: Task) {
    this.rememberFocus();
    this.taskToEdit.set(task);
    this.formError.set('');
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.formError.set('');
    this.restoreFocus();
  }

  requestCloseModal() {
    if (this.showModal() && !this.saving()) this.closeModal();
  }

  clearError() {
    this.errorMessage.set('');
  }

  private rememberFocus() {
    this.focusBeforeModal = document.activeElement as HTMLElement | null;
  }

  private restoreFocus() {
    this.focusBeforeModal?.focus();
    this.focusBeforeModal = null;
  }

  private showError(err: ApiError, fallback: string) {
    this.errorMessage.set(err.error || fallback);
  }

  private replaceTask(task: Task) {
    this.tasks.update((tasks) => tasks.map((t) => (t.id === task.id ? task : t)));
  }
}
