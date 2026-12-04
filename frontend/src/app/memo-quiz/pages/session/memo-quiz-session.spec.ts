import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { MemoQuizSession } from './memo-quiz-session';
import { SessionControllerApi, SessionDto } from '../../../api';

describe('MemoQuizSession', () => {
  let component: MemoQuizSession;
  let fixture: ComponentFixture<MemoQuizSession>;
  let sessionApiMock: {
    todaySession: ReturnType<typeof vi.fn>;
    answer: ReturnType<typeof vi.fn>;
    completeSession: ReturnType<typeof vi.fn>;
  };

  const todaySessionMock: SessionDto = {
    id: 42,
    startedAt: new Date('2026-02-11T00:00:00.000Z').toISOString(),
    cards: [{ cardId: 7, front: 'Question', back: 'Bonne reponse', box: 1 }],
  };

  beforeEach(async () => {
    sessionApiMock = {
      todaySession: vi.fn(() => of(todaySessionMock)),
      answer: vi.fn(() => of({ correct: true })),
      completeSession: vi.fn(() => of({ sessionId: 42, endedAt: new Date().toISOString(), durationSeconds: 60 })),
    };

    await TestBed.configureTestingModule({
      imports: [MemoQuizSession],
      providers: [{ provide: SessionControllerApi, useValue: sessionApiMock as unknown as SessionControllerApi }],
    }).compileComponents();

    fixture = TestBed.createComponent(MemoQuizSession);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends the exact card answer when marking a response as correct', () => {
    component.phase = 'ANSWER';
    component.markAnswer(true);

    expect(sessionApiMock.answer).toHaveBeenCalledTimes(1);
    const payload = vi.mocked(sessionApiMock.answer).mock.calls[0][0];
    expect(payload.sessionId).toBe(42);
    expect(payload.cardId).toBe(7);
    expect(payload.answer).toBe('Bonne reponse');
    expect(sessionApiMock.completeSession).toHaveBeenCalledWith({ sessionId: 42 });
  });

  it('sends an intentionally incorrect answer text when marking a response as incorrect', () => {
    component.phase = 'ANSWER';
    component.markAnswer(false);

    expect(sessionApiMock.answer).toHaveBeenCalledTimes(1);
    const payload = vi.mocked(sessionApiMock.answer).mock.calls[0][0];
    expect(payload.sessionId).toBe(42);
    expect(payload.cardId).toBe(7);
    expect(payload.answer).toContain('__mq_incorrect__');
    expect(payload.answer).not.toBe('Bonne reponse');
  });
  it('allows retrying completion after a failure', () => {
    sessionApiMock.completeSession.mockReturnValueOnce(throwError(() => new Error('network')));
    component.phase = 'ANSWER';
    component.markAnswer(true);
    expect(component.completionFailed).toBe(true);
    expect(component.loadingAnswer).toBe(false);
    component.retryCompleteSession();
    expect(component.phase).toBe('DONE');
    expect(sessionApiMock.completeSession).toHaveBeenCalledTimes(2);
  });

  it('reports a failed answer without advancing', () => {
    sessionApiMock.answer.mockReturnValueOnce(throwError(() => new Error('network')));
    component.phase = 'ANSWER';
    component.markAnswer(true);
    expect(component.errorMessage).toBe('Impossible d’enregistrer la réponse.');
    expect(component.index).toBe(0);
    expect(component.loadingAnswer).toBe(false);
    expect(sessionApiMock.completeSession).not.toHaveBeenCalled();
  });

});
