import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { TaskFormComponent } from './task-form.component';
import { Task } from '../../models/task';

describe('TaskFormComponent', () => {
  let fixture: ComponentFixture<TaskFormComponent>;
  let component: TaskFormComponent;
  let element: HTMLElement;

  const existingTask: Task = {
    id: 1,
    title: 'Write the README',
    description: 'In English and French',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-24',
  };

  const titleInput = () => element.querySelector<HTMLInputElement>('#task-title')!;

  const typeTitle = (text: string) => {
    titleInput().value = text;
    titleInput().dispatchEvent(new Event('input'));
  };

  const submit = () => element.querySelector<HTMLButtonElement>('.btn-submit')!.click();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFormComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
  });

  // Creates the form, optionally in edit mode, and waits for ngModel to be ready
  const render = async (taskToEdit?: Task) => {
    if (taskToEdit) fixture.componentRef.setInput('taskToEdit', taskToEdit);
    fixture.detectChanges();
    await fixture.whenStable();
  };

  it('focuses the title field when it opens', async () => {
    await render();
    expect(document.activeElement).toBe(titleInput());
  });

  it('emits the new task with the default values', async () => {
    await render();
    const added = vi.fn();
    component.taskAdded.subscribe(added);

    typeTitle('Buy milk');
    submit();

    expect(added).toHaveBeenCalledWith({
      title: 'Buy milk',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: '',
    });
  });

  it('refuses an empty title and shows an error', async () => {
    await render();
    const added = vi.fn();
    component.taskAdded.subscribe(added);

    typeTitle('   ');
    submit();
    fixture.detectChanges();

    expect(added).not.toHaveBeenCalled();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'task.form.titleRequired'
    );
  });

  it('edits a copy: the original task only changes once the API confirms', async () => {
    await render(existingTask);
    const modified = vi.fn();
    component.taskModified.subscribe(modified);

    expect(titleInput().value).toBe('Write the README');
    typeTitle('Write the docs');
    submit();

    expect(modified).toHaveBeenCalledWith({ ...existingTask, title: 'Write the docs' });
    expect(existingTask.title).toBe('Write the README');
  });

  it('keeps what the user typed when a server error arrives', async () => {
    await render();
    typeTitle('My task');

    fixture.componentRef.setInput('serverError', 'apiErrors.SERVER_ERROR');
    fixture.detectChanges();

    expect(component.task.title).toBe('My task');
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'apiErrors.SERVER_ERROR'
    );
  });

  it('disables the buttons while saving', async () => {
    fixture.componentRef.setInput('saving', true);
    await render();

    const buttons = Array.from(element.querySelectorAll('button'));
    expect(buttons.every((button) => button.disabled)).toBe(true);
  });
});
