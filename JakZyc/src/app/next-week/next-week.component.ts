import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { shortcutOf, stopRepeatedPress } from '../keyboard/shortcuts';
import { GameService } from '../services/game.service';

/** The button under the board that moves time; it stays in sight while the board is scrolled. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-next-week',
  templateUrl: './next-week.component.html',
  styleUrls: ['./next-week.component.scss'],
})
export class NextWeekComponent {
  private gameService = inject(GameService);
  private router = inject(Router);
  private modalService = inject(NgbModal);

  @ViewChild('nextTurnButton') nextTurnButton?: ElementRef<HTMLButtonElement>;

  /** Time moves only from the board: not while the character is edited or another screen is open. */
  get onBoard(): boolean {
    return this.router.url.split(/[?#]/)[0] === '/game';
  }

  get canStartWeek(): boolean {
    return this.onBoard && this.gameService.canAct && !this.gameService.player$.value.insolvent;
  }

  /** Space does what the button does, and only when the button could be clicked. */
  @HostListener('document:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    stopRepeatedPress(event);
    const button = this.nextTurnButton?.nativeElement;
    const visible = button?.checkVisibility ? button.checkVisibility() : !!button;
    if (shortcutOf(event) !== 'next' || !visible || !this.canStartWeek || this.modalService.hasOpenModals()) {
      return;
    }

    event.preventDefault(); // the page would scroll
    this.nextTurn();
  }

  nextTurn() {
    if (!this.canStartWeek) {
      return;
    }
    // on a phone the summary of the board is at the top: the new week is looked at from there
    if (window.matchMedia?.('(max-width: 767.98px)').matches) {
      window.scrollTo({ top: 0 });
    }
    this.gameService.startNewTurn();
  }
}
