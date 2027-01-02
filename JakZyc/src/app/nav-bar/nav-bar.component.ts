import { MONTHS_LIST } from '../models/constants/monthsList';
import { Component, ElementRef, HostListener, OnInit, ChangeDetectionStrategy, inject, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { shortcutOf, stopRepeatedPress } from '../keyboard/shortcuts';
import { Age } from '../models/age.model';
import { GameService } from '../services/game.service';
import { IPlayer } from '../models/player.model';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.scss']
})
export class NavBarComponent implements OnInit {
  currentDate = new Age();
  currentPlayer: IPlayer;

  monthsList = MONTHS_LIST;
  /** The menu collapses on narrow screens. */
  menuOpen = false;
  private gameService = inject(GameService);
  private router = inject(Router);
  private modalService = inject(NgbModal);

  @ViewChild('nextTurnButton') nextTurnButton?: ElementRef<HTMLButtonElement>;

  /** Time moves only from the board: not while the character is edited or another screen is open. */
  get onBoard(): boolean {
    return this.router.url.split(/[?#]/)[0] === '/game';
  }

  get canStartWeek(): boolean {
    return this.onBoard && this.gameService.canAct && !this.currentPlayer?.insolvent;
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

  ngOnInit(): void {
    this.gameService.player$.subscribe(p => {
      this.currentPlayer = p;
      this.currentDate = { ...p.age, year: p.birthYear + p.age.year };
    });

  }

  nextTurn() {
    if (this.canStartWeek) {
      this.gameService.startNewTurn();
    }
  }

}
