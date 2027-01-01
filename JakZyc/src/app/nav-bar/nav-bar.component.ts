import { MONTHS_LIST } from '../models/constants/monthsList';
import { Component, OnInit } from '@angular/core';
import { IAge, Age } from '../models/age.model';
import { GameService } from '../services/game.service';
import { IPlayer } from '../models/player.model';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.scss']
})
export class NavBarComponent implements OnInit {
  currentDate = new Age();
  currentPlayer: IPlayer;

  monthsList = MONTHS_LIST;
  turnPending$ = this.gameService.turnPending$;

  constructor(
    private gameService: GameService,
  ) { }

  ngOnInit(): void {
    this.gameService.player$.subscribe(p => {
      this.currentDate = { ...p.age, year: p.birthYear + p.age.year };
    });

  }

  nextTurn() {
    this.gameService.startNewTurn();
  }

}
