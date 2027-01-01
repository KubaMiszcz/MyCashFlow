import { GameService } from './../services/game.service';
import { IPlayer } from '../models/player.model';
import { Component, Input, OnInit } from '@angular/core';
import { GameSettingsService } from '../services/game-settings.service';

@Component({
  selector: 'app-player-card',
  templateUrl: './player-card.component.html',
  styleUrls: ['./player-card.component.scss']
})
export class PlayerCardComponent implements OnInit {
  @Input() player: IPlayer;
  paydayInterval = 0;

  totalIncomes = 0;
  totalExpenses = 0;

  get salaryMessage() {
    let message = this.player.age.day === 1 ?
      'WYPLATA!'
      : 'wyplata za ' + (this.paydayInterval - this.player.age.day) + ' dni';
    return message;
  }

  get isBalanceNegative() {
    return this.totalIncomes - this.totalExpenses < 0;
  }

  constructor(
    private gameService: GameService,
    private gameSettingsService: GameSettingsService,
  ) { }

  ngOnInit(): void {
    this.paydayInterval = this.gameSettingsService.paydayIntervalInWeeks * this.gameSettingsService.turnDurationInDays;
    this.gameService.totalIncomes$.subscribe(i => this.totalIncomes = i);
    this.gameService.totalExpenses$.subscribe(i => this.totalExpenses = Math.abs(i));
  }

}
