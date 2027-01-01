import { Component, ChangeDetectionStrategy, DoCheck, inject } from '@angular/core';
import { Router } from '@angular/router';

import { IOutcome, summariseOutcome } from '../finance/summary';
import { GameService } from '../services/game.service';

/** The screens that cover the game: handing the device over, and the end of the party. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-game-overlay',
  templateUrl: './game-overlay.component.html',
  styleUrls: ['./game-overlay.component.scss'],
})
export class GameOverlayComponent implements DoCheck {
  private gameService = inject(GameService);
  private router = inject(Router);
  handover$ = this.gameService.handover$;
  /** The result can be put aside to look at the board and the report. */
  resultHidden = false;

  /** A new party, however it was started, shows its result again. */
  ngDoCheck(): void {
    if (!this.isOver) {
      this.resultHidden = false;
    }
  }

  get isOver() {
    return this.gameService.isOver;
  }

  get playerName() {
    return this.gameService.player$.value.name;
  }

  get title(): string {
    const winner = this.gameService.winner;
    if (winner) {
      return `${winner.name}: marzenie spełnione!`;
    }

    return this.gameService.players.length > 1 ? 'Koniec gry: wszyscy zbankrutowali' : 'Koniec gry: bankructwo';
  }

  /** The winner first, then everybody else in turn order. */
  get outcomes(): IOutcome[] {
    return this.gameService.players.map(summariseOutcome)
      .sort((a, b) => Number(b.status === 'won') - Number(a.status === 'won'));
  }

  /** The player who has just dropped out, shown while the device changes hands. */
  droppedOut(seat: number): IOutcome | null {
    const player = this.gameService.players[seat];

    return player?.status === 'bankrupt' ? summariseOutcome(player) : null;
  }

  takeOver() {
    this.gameService.confirmHandover();
  }

  newGame() {
    this.gameService.startNewGame(this.gameService.players.length);
    this.router.navigate(['/player-info']);
  }
}
