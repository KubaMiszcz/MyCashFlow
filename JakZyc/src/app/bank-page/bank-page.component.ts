import { Component, ChangeDetectionStrategy, DoCheck, inject } from '@angular/core';

import { assetFlow, assetsValue, loansOf, netWorth, outstandingPrincipal, regularIncome, saleValueOfAll } from '../finance/balance';
import { ILoanQuote } from '../finance/loan';
import { IIncome } from '../models/income.model';
import { IPlayer } from '../models/player.model';
import { GameService } from '../services/game.service';

const PREPAY_SHARES = [20, 40, 60, 80, 100];
const WHOLE_ONLY_BELOW = 1000;

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-bank-page',
  templateUrl: './bank-page.component.html',
})
export class BankPageComponent implements DoCheck {
  private gameService = inject(GameService);
  player$ = this.gameService.player$;

  amount: number | null = 1000;
  /** The amount waiting for a second click; any change of the field withdraws it. */
  confirmingLoan: number | null = null;
  confirmingSale: number | null = null;
  prepayAmounts: { [loanId: number]: number | null } = {};
  /** Whose turn, and which, the form was filled in. */
  private filledIn = '';

  /** What one player has started must not wait for a single click of the next one, or of another week. */
  ngDoCheck(): void {
    const moment = this.gameService.currentSeat + ':' + this.gameService.player$.value.turnsPlayed;
    if (moment !== this.filledIn) {
      this.filledIn = moment;
      this.amount = 1000;
      this.confirmingLoan = null;
      this.confirmingSale = null;
      this.prepayAmounts = {};
    }
  }

  get canAct() {
    return this.gameService.canAct;
  }

  get minimumLoan() {
    return this.gameService.settings.credit.minimumCashLoan;
  }

  get quote(): ILoanQuote | null {
    return this.gameService.quoteCashLoan(Number(this.amount));
  }

  summary(player: IPlayer) {
    return {
      income: regularIncome(player),
      assets: assetsValue(player),
      debt: outstandingPrincipal(player),
      netWorth: netWorth(player),
      saleOfAll: saleValueOfAll(player, this.gameService.settings.saleShare),
      limit: this.gameService.creditLimit(player),
      available: this.gameService.availableCredit(player),
    };
  }

  loans(player: IPlayer) {
    return loansOf(player);
  }

  flow(player: IPlayer, asset: IIncome) {
    return assetFlow(player, asset.assetId!);
  }

  salePrice(asset: IIncome) {
    return this.gameService.getSalePrice(asset);
  }

  borrow() {
    const amount = Number(this.amount);
    if (this.confirmingLoan !== amount) {
      this.confirmingLoan = amount;

      return;
    }
    this.gameService.borrow(amount);
    this.confirmingLoan = null;
  }

  /** Shares of the capital still owed; a small remainder is only repaid whole. */
  prepayOptions(loan: IIncome) {
    if (loan.principal! < WHOLE_ONLY_BELOW) {
      return [];
    }

    return PREPAY_SHARES.map(share => ({ share, amount: Math.round(loan.principal! * share / 100) }));
  }

  choose(loan: IIncome, amount: number) {
    this.prepayAmounts[loan.loanId!] = amount;
  }

  /** What confirming the amount in the field would do. */
  preview(loan: IIncome) {
    const amount = Number(this.prepayAmounts[loan.loanId!]);
    const next = this.gameService.quotePrepayment(loan.loanId!, amount);

    return next && { amount, ...next, affordable: amount <= this.gameService.player$.value.totalCash };
  }

  prepay(loan: IIncome) {
    if (this.gameService.prepay(loan.loanId!, Number(this.prepayAmounts[loan.loanId!]))) {
      delete this.prepayAmounts[loan.loanId!];
    }
  }

  canPayOff(loan: IIncome) {
    return this.gameService.canPayOffLoan(loan.loanId!);
  }

  payOff(loan: IIncome) {
    this.gameService.payOffLoan(loan.loanId!);
  }

  sell(asset: IIncome) {
    if (this.confirmingSale !== asset.assetId) {
      this.confirmingSale = asset.assetId!;

      return;
    }
    this.gameService.sellAsset(asset.assetId!);
    this.confirmingSale = null;
  }
}
