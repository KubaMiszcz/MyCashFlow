import { GameService } from './../services/game.service';
import { IPlayer } from '../models/player.model';
import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { dreamFunds, monthlyInstalments, outstandingPrincipal } from '../finance/balance';
import { GameSettingsService } from '../services/game-settings.service';

export interface IWarning {
  level: 'danger' | 'warning';
  text: string;
}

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

  /** Cash less the capital owed: what the dream is compared with. */
  get dreamFunds() {
    return dreamFunds(this.player);
  }

  get debt() {
    return outstandingPrincipal(this.player);
  }

  /** How much of the dream's price is already there, in percent. */
  get goalProgress(): number {
    const price = this.player.goal?.price ?? 0;

    return price > 0 ? Math.min(100, Math.max(0, Math.floor(100 * this.dreamFunds / price))) : 0;
  }

  quickSale(value: number) {
    return Math.round(value * this.gameSettingsService.saleShare);
  }

  /** What the player should know before going on; nothing here blocks a legal move by itself. */
  get warnings(): IWarning[] {
    const player = this.player;
    const warnings: IWarning[] = [];

    if (player.status === 'bankrupt') {
      return [{ level: 'danger', text: 'Bankructwo: ta postać nie gra już dalej.' }];
    }
    if (player.insolvent) {
      warnings.push({
        level: 'danger',
        text: `Brakuje ${-player.totalCash} PLN i bank nie pożyczy więcej. Sprzedaj coś (zakładka „Bank”), żeby grać dalej.`,
      });
    } else if (player.totalCash < 0) {
      warnings.push({
        level: 'danger',
        text: 'Konto jest na minusie. Rozliczy to wypłata; jeśli nie wystarczy, bank udzieli kredytu awaryjnego.',
      });
    }
    if (player.unemployedPaydays > 0) {
      warnings.push({ level: 'danger', text: `Bez pracy: wypłat bez pensji przed Tobą: ${player.unemployedPaydays}.` });
    }
    if (monthlyInstalments(player) > player.job.salary) {
      warnings.push({ level: 'warning', text: 'Same raty są większe niż Twoja pensja.' });
    } else if (this.isBalanceNegative) {
      warnings.push({ level: 'warning', text: 'Miesięczne wydatki są większe niż dochody.' });
    }

    return warnings;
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
