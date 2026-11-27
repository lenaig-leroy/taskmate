import type { Mock } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from './confirm-modal.component';

describe('ConfirmModalComponent', () => {
  let fixture: ComponentFixture<ConfirmModalComponent>;
  let element: HTMLElement;
  let confirmed: Mock<() => void>;
  let cancelled: Mock<() => void>;

  const pressEscape = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

  const cancelButton = () => element.querySelector<HTMLButtonElement>('.btn-cancel')!;
  const confirmButton = () => element.querySelector<HTMLButtonElement>('.btn-danger')!;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmModalComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmModalComponent);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('isDanger', true);
    fixture.componentRef.setInput('itemName', 'Write the README');

    confirmed = vi.fn();
    cancelled = vi.fn();
    fixture.componentInstance.confirm.subscribe(confirmed);
    fixture.componentInstance.cancel.subscribe(cancelled);
    fixture.detectChanges();
  });

  it('focuses the cancel button, so a reflex Enter deletes nothing', () => {
    expect(document.activeElement).toBe(cancelButton());
  });

  it('shows the name of the item concerned', () => {
    expect(element.textContent).toContain('Write the README');
  });

  it('emits confirm or cancel from the buttons', () => {
    confirmButton().click();
    expect(confirmed).toHaveBeenCalledTimes(1);

    cancelButton().click();
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('closes with Escape', () => {
    pressEscape();
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('cannot be closed or confirmed twice while busy', () => {
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();

    pressEscape();
    fixture.componentInstance.onConfirm();

    expect(cancelled).not.toHaveBeenCalled();
    expect(confirmed).not.toHaveBeenCalled();
    expect(cancelButton().disabled).toBe(true);
    expect(confirmButton().disabled).toBe(true);
  });
});
