import { GameService } from './../services/game.service';
import { IPlayer } from '../models/player.model';
import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { GameSettingsService } from '../services/game-settings.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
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
    // days of the month are 1, 8, 15 and 22; the next payday is day 1 of the next month
    return this.player.age.day === 1 ?
      'WYPŁATA!'
      : 'wypłata za ' + (this.paydayInterval - this.player.age.day + 1) + ' dni';
  }

  /** How much of the month has passed since the last payday, in percent. */
  get monthProgress() {
    return (this.player.age.day - 1) / this.paydayInterval * 100;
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
