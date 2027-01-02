import { MONTHS_LIST } from '../models/constants/monthsList';
import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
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

  get canStartWeek(): boolean {
    return this.gameService.canAct && !this.currentPlayer?.insolvent;
  }

  ngOnInit(): void {
    this.gameService.player$.subscribe(p => {
      this.currentPlayer = p;
      this.currentDate = { ...p.age, year: p.birthYear + p.age.year };
    });

  }

  nextTurn() {
    this.gameService.startNewTurn();
  }

}
