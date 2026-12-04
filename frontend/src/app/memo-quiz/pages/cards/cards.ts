import {
  AfterViewInit,
  Component,
  OnInit,
  ViewChild,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import {
  CardDialogData,
  CardDialogResult,
  MemoQuizCardDialog,
} from '../../shared/ui/card-dialog/memo-quiz-card-dialog';
import {
  MemoQuizJsonImportDialog,
  MemoQuizJsonImportDialogResult,
} from '../../shared/ui/json-import-dialog/memo-quiz-json-import-dialog';
import { CardControllerApi, CardDto, CreateCardRequest, UpdateCardRequest } from '../../../api';

interface ViewCard {
  id: number;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-cards',
  imports: [
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressBarModule,
  ],
  templateUrl: './cards.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './cards.scss',
})
export class Cards implements AfterViewInit, OnInit {
  private dialog = inject(MatDialog);
  private cardApi = inject(CardControllerApi);

  displayedColumns: string[] = ['question', 'answer', 'actions'];
  dataSource = new MatTableDataSource<ViewCard>([]);

  loading = false;
  errorMessage: string | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  get loadedCardsCountLabel(): string {
    const count = this.dataSource.data.length;
    return `${count} ${count > 1 ? 'cartes' : 'carte'}`;
  }

  ngOnInit(): void {
    this.reloadCards();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // filtre case insensitive sur question+answer
    this.dataSource.filterPredicate = (data: ViewCard, filter: string) => {
      const normalized = filter.trim().toLowerCase();
      return (
        data.question.toLowerCase().includes(normalized) ||
        data.answer.toLowerCase().includes(normalized)
      );
    };
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value ?? '';
    this.dataSource.filter = value.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  openCreateCardDialog(): void {
    const ref = this.dialog.open(MemoQuizCardDialog, {
      width: '560px',
      data: { mode: 'create' } as CardDialogData,
    });

    ref.afterClosed().subscribe((result: CardDialogResult | undefined) => {
      if (result && result.question && result.answer) {
        this.errorMessage = null;
        const request: CreateCardRequest = {
          front: result.question,
          back: result.answer,
        };
        this.cardApi.createCard(request).subscribe({
          next: () => this.reloadCards(),
          error: (error) => {
            console.error('[MemoQuiz] createCard failed', error);
            this.errorMessage = 'Impossible de créer la carte.';
          },
        });
      }
    });
  }

  openJsonImportDialog(): void {
    const ref = this.dialog.open(MemoQuizJsonImportDialog, {
      width: '680px',
    });

    ref.afterClosed().subscribe((result: MemoQuizJsonImportDialogResult | undefined) => {
      if (result?.imported) {
        this.reloadCards();
      }
    });
  }

  openEditCardDialog(card: ViewCard): void {
    const ref = this.dialog.open(MemoQuizCardDialog, {
      width: '560px',
      data: { mode: 'edit', question: card.question, answer: card.answer } as CardDialogData,
    });

    ref.afterClosed().subscribe((result: CardDialogResult | undefined) => {
      if (result && result.question && result.answer) {
        this.errorMessage = null;
        const request: UpdateCardRequest = {
          front: result.question,
          back: result.answer,
        };
        this.cardApi.updateCard(card.id, request).subscribe({
          next: () => this.reloadCards(),
          error: (error) => {
            console.error('[MemoQuiz] updateCard failed', error);
            this.errorMessage = 'Impossible de modifier la carte.';
          },
        });
      }
    });
  }

  deleteCard(card: ViewCard): void {
    const confirmed = window.confirm('Supprimer cette carte ?');
    if (!confirmed) {
      return;
    }

    this.errorMessage = null;
    const request: UpdateCardRequest = { status: 'ARCHIVED' };
    this.cardApi.updateCard(card.id, request).subscribe({
      next: () => this.reloadCards(),
      error: (error) => {
        console.error('[MemoQuiz] archiveCard failed', error);
        this.errorMessage = 'Impossible de supprimer la carte.';
      },
    });
  }

  private reloadCards(): void {
    this.loading = true;
    this.errorMessage = null;
    this.cardApi.listCards(undefined, undefined, undefined, 0, 200).subscribe({
      next: (cards: CardDto[]) => {
        this.dataSource.data = cards
          .filter((card): card is CardDto & { id: number } => typeof card.id === 'number')
          .map((card) => ({ id: card.id, question: card.front ?? '', answer: card.back ?? '' }));
        this.loading = false;
      },
      error: () => {
        this.dataSource.data = [];
        this.errorMessage = 'Impossible de charger les cartes.';
        this.loading = false;
      },
    });
  }
}
