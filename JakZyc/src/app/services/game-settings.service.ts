import { Injectable } from '@angular/core';

import { IBuybackRules } from '../finance/buyback';

export interface ICreditRules {
  /** Limit = this many regular monthly incomes ... */
  incomeMultiplier: number;
  /** ... plus this share of the value of everything sellable. */
  assetShare: number;
  /** An emergency loan is at least this share of the limit. */
  emergencyLimitShare: number;
  /** Fixed nominal yearly rates. */
  rates: { purchase: number, cash: number, emergency: number };
  /** Number of instalments by the borrowed amount; the first matching row applies. */
  terms: { upTo: number, months: number }[];
  minimumCashLoan: number;
}

/** Every tunable number of the economy is here. */
@Injectable({
  providedIn: 'root'
})
export class GameSettingsService {

  // Rates follow NBP data for late 2026 (new consumer loans about 9.5 %, statutory cap 14.5 %).
  // The limits are rules of this game, not requirements of any bank.
  credit: ICreditRules = {
    incomeMultiplier: 10,
    assetShare: 0.8,
    emergencyLimitShare: 0.1,
    rates: { purchase: 0.10, cash: 0.12, emergency: 0.14 },
    terms: [
      { upTo: 1000, months: 3 },
      { upTo: 3000, months: 6 },
      { upTo: 8000, months: 12 },
      { upTo: 20000, months: 24 },
      { upTo: 50000, months: 36 },
      { upTo: Infinity, months: 48 },
    ],
    minimumCashLoan: 100,
  };

  /** An owned item sells for this share of its base value. */
  saleShare = 0.8;
  /** Offers to buy an item back: 1 to 3 planned weeks a year, 1.875 on average (25 / 62.5 / 12.5 %). */
  buyback: IBuybackRules = {
    extraOfferChance: { first: 50, afterSuccess: 25, afterMiss: 50 },
    shares: [90, 95, 100, 105, 110, 115, 120, 125, 130, 135, 140],
  };
  /** How many weeks one player keeps the device in a game for several: a month, a quarter or a year. */
  turnLengths = [4, 12, 48];
  defaultTurnLength = 48;
  /** Turns before a card that was shown may come again, while the category has others. */
  cardRepeatGap = 12;
  /** Take-home pay at the 2027 minimum wage; a drawn salary is never lower (see ECONOMY.md). */
  minimumSalary = 3700;
  initialPersonalExpensesRate = 0.5;
  turnDurationInDays = 7;
  paydayIntervalInWeeks = 4;
  incomeNamePrefix = 'dochód: ';
  expenseNamePrefix = 'utrzymanie: ';
  birthDayGiftRate = 0.2;
}
