import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { TaskListComponent } from './task-list.component';
import { Task } from '../../models/task';

describe('TaskListComponent', () => {
  let fixture: ComponentFixture<TaskListComponent>;
  let element: HTMLElement;

  const tasks: Task[] = [
    {
      id: 1,
      title: 'Write the README',
      description: '',
      status: 'todo',
      priority: 'high',
      dueDate: '2026-12-24',
    },
    {
      id: 2,
      title: 'Deploy the app',
      description: '',
      status: 'done',
      priority: 'low',
      dueDate: null,
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskListComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
  });

  it('shows done tasks as ticked', () => {
    const checkboxes = element.querySelectorAll<HTMLInputElement>('.task-checkbox');
    expect([...checkboxes].map((checkbox) => checkbox.checked)).toEqual([false, true]);
  });

  it('shows the due date only when there is one', () => {
    expect(element.querySelectorAll('.task-date').length).toBe(1);
    expect(element.querySelector('.task-date')?.textContent).toContain('Dec 24, 2026');
  });

  it('emits a copy with the opposite status, without changing the input', () => {
    const toggled = vi.fn();
    fixture.componentInstance.toggleTask.subscribe(toggled);

    element.querySelector<HTMLInputElement>('#chk-1')!.click();

    expect(toggled).toHaveBeenCalledWith({ ...tasks[0], status: 'done' });
    expect(tasks[0].status).toBe('todo');
  });
});
