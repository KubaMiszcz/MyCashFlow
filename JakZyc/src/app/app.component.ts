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

  /** Says whose turn it is when more than one person plays. */
  turnOf$ = this.gameService.player$.pipe(map(player => this.gameService.players.length > 1 && !this.gameService.isOver
    ? `Teraz gra: ${player.name} (${this.gameService.currentSeat + 1} z ${this.gameService.players.length})`
    : null));

  constructor(
    private router: Router,
  ) {
    this.router.navigate([this.gameService.isPlayerNewlyCreated() ? '/player-info' : '/game']);
  }
}
