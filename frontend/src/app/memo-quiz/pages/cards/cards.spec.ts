import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CardControllerApi } from '../../../api';
import { Cards } from './cards';

describe('Cards', () => {
  const card = { id: 1, front: 'Question', back: 'Réponse' };
  let api: { listCards: ReturnType<typeof vi.fn>; createCard: ReturnType<typeof vi.fn>; updateCard: ReturnType<typeof vi.fn> };
  let dialog: { open: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    api = { listCards: vi.fn(() => of([card])), createCard: vi.fn(() => of(card)), updateCard: vi.fn(() => of(card)) };
    dialog = { open: vi.fn(() => ({ afterClosed: () => of({ question: 'Nouvelle', answer: 'Réponse' }) })) };
    TestBed.configureTestingModule({ imports: [Cards], providers: [
      { provide: CardControllerApi, useValue: api },
      { provide: MatDialog, useValue: dialog },
    ] });
  });

  it('loads and displays cards', async () => {
    const fixture = TestBed.createComponent(Cards);
    await fixture.whenStable();
    expect(fixture.componentInstance.dataSource.data).toEqual([{ id: 1, question: 'Question', answer: 'Réponse' }]);
    expect(fixture.nativeElement.textContent).toContain('Question');
  });

  it('reports loading errors', async () => {
    api.listCards.mockReturnValue(throwError(() => new Error('network')));
    const fixture = TestBed.createComponent(Cards);
    await fixture.whenStable();
    expect(fixture.componentInstance.errorMessage).toBe('Impossible de charger les cartes.');
    expect(fixture.componentInstance.loading).toBe(false);
  });

  it('creates a card and reloads the list', async () => {
    const fixture = TestBed.createComponent(Cards);
    await fixture.whenStable();
    vi.spyOn(fixture.debugElement.injector.get(MatDialog), 'open').mockReturnValue({ afterClosed: () => of({ question: 'Nouvelle', answer: 'Réponse' }) } as never);
    fixture.componentInstance.openCreateCardDialog();
    expect(api.createCard).toHaveBeenCalledWith({ front: 'Nouvelle', back: 'Réponse' });
    expect(api.listCards).toHaveBeenCalledTimes(2);
  });

  it('archives a confirmed card and reloads the list', async () => {
    const fixture = TestBed.createComponent(Cards);
    await fixture.whenStable();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fixture.componentInstance.deleteCard({ id: 1, question: 'Question', answer: 'Réponse' });
    expect(api.updateCard).toHaveBeenCalledWith(1, { status: 'ARCHIVED' });
    expect(api.listCards).toHaveBeenCalledTimes(2);
    confirm.mockRestore();
  });
});
