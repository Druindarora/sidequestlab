import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CardControllerApi, QuizControllerApi } from '../../../api';
import { MemoQuizQuizAdmin } from './memo-quiz-quiz-admin';

describe('MemoQuizQuizAdmin', () => {
  it('calculates statistics from loaded cards and membership', async () => {
    TestBed.configureTestingModule({ imports: [MemoQuizQuizAdmin], providers: [
      { provide: CardControllerApi, useValue: { listCards: () => of([
        { id: 1, front: 'A', back: 'B', status: 'ACTIVE' },
        { id: 2, front: 'C', back: 'D', status: 'INACTIVE' },
        { id: 3, front: 'E', back: 'F', status: 'ARCHIVED' },
      ]) } },
      { provide: QuizControllerApi, useValue: { listDefaultQuizCards: () => of([{ cardId: 1, box: 2 }]) } },
    ] });
    const fixture = TestBed.createComponent(MemoQuizQuizAdmin);
    await fixture.whenStable();
    expect(fixture.componentInstance.statistics().inactive).toBe(1);
    expect(fixture.componentInstance.statistics().archived).toBe(1);
    expect(fixture.componentInstance.statistics().boxes[2]).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Boîte 2 : 1');
  });

  it('reports a failed load', async () => {
    TestBed.configureTestingModule({ imports: [MemoQuizQuizAdmin], providers: [
      { provide: CardControllerApi, useValue: { listCards: () => throwError(() => new Error('network')) } },
      { provide: QuizControllerApi, useValue: { listDefaultQuizCards: vi.fn(() => of([])) } },
    ] });
    const fixture = TestBed.createComponent(MemoQuizQuizAdmin);
    await fixture.whenStable();
    expect(fixture.componentInstance.errorMessage).toBe('Impossible de charger les cartes.');
    expect(fixture.componentInstance.loading).toBe(false);
  });
});
