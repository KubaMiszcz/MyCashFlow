import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, Output } from '@angular/core';

import { monthlyInstalments, saleValueOfAll } from '../finance/balance';
import { goalProgress, IWarning, paydayMessage, warningsOf } from '../finance/progress';
import { SALARY_EVENT_ID } from '../models/event.model';
import { IPlayer } from '../models/player.model';
import { GameSettingsService } from '../services/game-settings.service';

export type Panel = 'player' | 'expenses' | 'incomes' | 'assets';

/** The four panels of the board in short, two by two, for a phone; a tap opens the whole panel. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-board-summary',
  templateUrl: './board-summary.component.html',
  styleUrls: ['./board-summary.component.scss'],
})
export class BoardSummaryComponent {
  @Input() player!: IPlayer;
  /** The totals the full panels show; expenses are below zero. */
  @Input() totalIncomes = 0;
  @Input() totalExpenses = 0;
  @Input() totalAssets = 0;
  @Output() open = new EventEmitter<Panel>();

  private settings = inject(GameSettingsService);

  get balance() {
    return this.totalIncomes - Math.abs(this.totalExpenses);
  }

  get goal() {
    return goalProgress(this.player);
  }

  get payday() {
    return paydayMessage(this.player.age.day, this.settings.paydayIntervalInWeeks * this.settings.turnDurationInDays);
  }

  /** The most serious thing to worry about; the full panel says it all. */
  get warning(): IWarning | undefined {
    return warningsOf(this.player, this.balance < 0)[0];
  }

  get instalments() {
    return monthlyInstalments(this.player);
  }

  get salary() {
    const salary = this.player.incomes.find(income => income.relatedEventId === SALARY_EVENT_ID);

    return this.player.unemployedPaydays ? 0 : salary?.value ?? 0;
  }

  get forSale() {
    return saleValueOfAll(this.player, this.settings.saleShare);
  }
}
