import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { GameService, SaveProblem } from './services/game.service';

const SAVE_MESSAGES: Record<Exclude<SaveProblem, null>, string> = {
  damaged: 'Zapis gry jest uszkodzony lub niezgodny. Zostaje nietknięty, a ta partia nie jest zapisywana, '
    + 'dopóki nie wybierzesz „Nowa gra”.',
  newer: 'Zapis pochodzi z nowszej wersji gry. Zostaje nietknięty, a ta partia nie jest zapisywana, '
    + 'dopóki nie wybierzesz „Nowa gra”.',
  unavailable: 'Przeglądarka nie daje dostępu do pamięci lokalnej. Gra działa, ale nie zostanie zapisana.',
  failed: 'Nie udało się zapisać gry. Ostatni udany zapis pozostał bez zmian.',
  conflict: 'Gra została zmieniona w innym oknie. Odśwież stronę, aby wczytać aktualny stan.',
};

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  private gameService = inject(GameService);
  saveProblem$ = this.gameService.saveProblem$;
  saveMessages = SAVE_MESSAGES;
  oldSaveNoticeClosed = false;

  get showOldSaveNotice(): boolean {
    return this.gameService.loadedOldSave && !this.oldSaveNoticeClosed;
  }

  /** Says whose turn it is when more than one person plays, and how long it still lasts. */
  turnOf$ = this.gameService.player$.pipe(map(player => {
    const game = this.gameService;
    if (game.players.length < 2 || game.isOver) {
      return null;
    }
    const whose = `Teraz gra: ${player.name} (${game.currentSeat + 1} z ${game.players.length})`;
    if (game.turnLength === 1) {
      return whose;
    }

    return whose + (game.weeksLeftInTurn
      ? ` · tygodni do przekazania: ${game.weeksLeftInTurn}`
      : ' · sprzedaj coś, żeby przekazać turę');
  }));

  constructor(
    private router: Router,
  ) {
    this.router.navigate([this.gameService.isPlayerNewlyCreated() ? '/player-info' : '/game']);
  }
}
