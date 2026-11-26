import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import { TaskManagerComponent } from './task-manager.component';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task';

const task = (id: number, title: string, status: Task['status'] = 'todo'): Task => ({
  id,
  title,
  description: '',
  status,
  priority: 'medium',
  dueDate: null,
});

describe('TaskManagerComponent', () => {
  let fixture: ComponentFixture<TaskManagerComponent>;
  let component: TaskManagerComponent;
  // The API is replaced by a fake service: each test decides what it returns
  let taskService: { [K in keyof TaskService]: ReturnType<typeof vi.fn> };

  const ids = () => component.filteredTasks.map((t) => t.id);

  beforeEach(async () => {
    taskService = {
      getTasks: vi.fn(() =>
        of([task(1, 'Write the README'), task(2, 'Deploy the app', 'done'), task(3, 'Write tests')])
      ),
      createTask: vi.fn(),
      updateTask: vi.fn(),
      deleteTask: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [TaskManagerComponent],
      providers: [provideTranslateService(), { provide: TaskService, useValue: taskService }],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads and displays the tasks', () => {
    expect(taskService.getTasks).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelectorAll('.task-card').length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Deploy the app');
  });

  it('combines the status filter and the search (case-insensitive)', () => {
    component.onFilterChange('todo');
    expect(ids()).toEqual([1, 3]);

    component.onSearchChange('readme');
    expect(ids()).toEqual([1]);

    component.onFilterChange('all');
    component.onSearchChange('');
    expect(ids()).toEqual([1, 2, 3]);
  });

  it('adds the created task at the top, without reloading the list', () => {
    taskService.createTask.mockReturnValue(of(task(4, 'New task')));
    component.openAddModal();

    component.onTaskAdded(task(0, 'New task'));

    expect(ids()).toEqual([4, 1, 2, 3]);
    expect(component.showModal).toBe(false);
    expect(taskService.getTasks).toHaveBeenCalledTimes(1);
  });

  it('keeps the modal open with the error when the creation fails', () => {
    taskService.createTask.mockReturnValue(
      throwError(() => ({ error: 'apiErrors.TITLE_TOO_LONG', status: 400 }))
    );
    component.openAddModal();

    component.onTaskAdded(task(0, 'x'.repeat(101)));

    expect(component.showModal).toBe(true);
    expect(component.formError).toBe('apiErrors.TITLE_TOO_LONG');
    expect(component.saving).toBe(false);
  });

  it('ticks a task right away, and unticks it if the API fails', () => {
    const response = new Subject<Task>();
    taskService.updateTask.mockReturnValue(response);

    component.onToggle({ ...component.tasks[0], status: 'done' });
    expect(component.tasks[0].status).toBe('done'); // Optimistic update

    response.error({ error: '', status: 0 });
    expect(component.tasks[0].status).toBe('todo'); // Rolled back
    expect(component.errorMessage).toBe('tasks.errors.toggle');
  });

  it('removes a task once the deletion is confirmed', () => {
    taskService.deleteTask.mockReturnValue(of(undefined));

    component.onDelete(component.tasks[1]);
    expect(component.showDeleteModal).toBe(true);

    component.confirmDelete();
    expect(taskService.deleteTask).toHaveBeenCalledWith(2);
    expect(ids()).toEqual([1, 3]);
    expect(component.showDeleteModal).toBe(false);
  });

  it('uses the plural rules of the current language for the task count', () => {
    component.onSearchChange('nothing matches');
    expect(component.taskCountKey()).toBe('tasks.count.other'); // "0 tasks"

    TestBed.inject(TranslateService).use('fr');
    expect(component.taskCountKey()).toBe('tasks.count.one'); // "0 tâche"
  });
});
