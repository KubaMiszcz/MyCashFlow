import { IIncome } from './../models/income.model';
import { IPlayer } from './../models/player.model';
import { GameService } from './../services/game.service';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-game-board',
  templateUrl: './game-board.component.html',
  styleUrls: ['./game-board.component.scss']
})
export class GameBoardComponent implements OnInit {
  player: IPlayer;
  totalIncomes = 0;
  totalExpenses = 0;
  totalAssets = 0;

  constructor(
    private gameService: GameService,
  ) { }

  ngOnInit(): void {
    this.gameService.player$.subscribe(e => this.player = e);
    this.gameService.totalIncomes$.subscribe(e => this.totalIncomes = e);
    this.gameService.totalExpenses$.subscribe(e => this.totalExpenses = e);
    this.gameService.totalAssets$.subscribe(e => this.totalAssets = e);
  }

  onIncomeClick(value: IIncome) {
    this.gameService.showInfoCard(value);
  }

}
