import { GameService } from './../services/game.service';
import { IPlayer } from '../models/player.model';
import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { dreamFunds, outstandingPrincipal } from '../finance/balance';
import { goalProgress, IWarning, monthProgress, paydayMessage, warningsOf } from '../finance/progress';
import { GameSettingsService } from '../services/game-settings.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-player-card',
  templateUrl: './player-card.component.html',
  styleUrls: ['./player-card.component.scss']
})
export class PlayerCardComponent implements OnInit, OnDestroy {
  @Input() player: IPlayer;
  private subscriptions = new Subscription();
  paydayInterval = 0;

  totalIncomes = 0;
  totalExpenses = 0;

  get salaryMessage() {
    return paydayMessage(this.player.age.day, this.paydayInterval);
  }

  get monthProgress() {
    return monthProgress(this.player.age.day, this.paydayInterval);
  }

  get isBalanceNegative() {
    return this.totalIncomes - this.totalExpenses < 0;
  }

  /** Cash less the capital owed: what the dream is compared with. */
  get dreamFunds() {
    return dreamFunds(this.player);
  }

  get debt() {
    return outstandingPrincipal(this.player);
  }

  get goalProgress(): number {
    return goalProgress(this.player);
  }

  quickSale(value: number) {
    return Math.round(value * this.gameSettingsService.saleShare);
  }

  get warnings(): IWarning[] {
    return warningsOf(this.player, this.isBalanceNegative);
  }

  constructor(
    private gameService: GameService,
    private gameSettingsService: GameSettingsService,
  ) { }

  ngOnInit(): void {
    this.paydayInterval = this.gameSettingsService.paydayIntervalInWeeks * this.gameSettingsService.turnDurationInDays;
    this.subscriptions.add(this.gameService.totalIncomes$.subscribe(i => this.totalIncomes = i));
    this.subscriptions.add(this.gameService.totalExpenses$.subscribe(i => this.totalExpenses = Math.abs(i)));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

}
