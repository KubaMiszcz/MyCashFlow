import { Component } from '@angular/core';
import { Router } from '@angular/router';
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
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  saveProblem$ = this.gameService.saveProblem$;
  saveMessages = SAVE_MESSAGES;

  constructor(
    private router: Router,
    private gameService: GameService,
  ) {
    this.router.navigate([this.gameService.isPlayerNewlyCreated() ? '/player-info' : '/game']);
  }
}
