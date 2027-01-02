import { Component, ChangeDetectionStrategy, DoCheck, HostListener, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { IOutcome, summariseOutcome } from '../finance/summary';
import { shortcutOf } from '../keyboard/shortcuts';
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
  private modalService = inject(NgbModal);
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

  /** Enter takes the turn over; Escape puts the result aside. A new game is never started by a key. */
  @HostListener('document:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    const shortcut = shortcutOf(event);
    // a dialog lying on top of this screen gets the key
    if (shortcut === 'confirm' && !this.isOver && this.handover$.value && !this.modalService.hasOpenModals()) {
      event.preventDefault();
      this.takeOver();
    } else if (shortcut === 'cancel' && this.isOver && !this.resultHidden) {
      event.preventDefault();
      this.resultHidden = true;
    }
  }

  /** What the player who has just finished now owns, if its value was revealed. */
  appraisalOf(seat: number) {
    return this.gameService.players[seat]?.appraisal;
  }

  takeOver() {
    this.gameService.confirmHandover();
  }

  /** Weeks the player taking over has in front of them; 0 when it is not worth saying. */
  get turnWeeksAhead(): number {
    return this.gameService.turnLength > 1 ? this.gameService.weeksLeftInTurn : 0;
  }

  newGame() {
    const { turnLength, settings, players } = this.gameService;
    // a party saved with weekly turns starts the next one with a length that can be chosen
    const length = settings.turnLengths.includes(turnLength) ? turnLength : settings.defaultTurnLength;
    this.gameService.startNewGame(players.length, length);
    this.router.navigate(['/player-info']);
  }
}
