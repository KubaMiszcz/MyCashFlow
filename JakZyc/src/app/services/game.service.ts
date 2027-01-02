import { EventEmitter, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import {
  availableCredit, creditLimit, dreamFunds, loansOf, monthlyExpenses, monthlyIncome, netWorth, outstandingPrincipal,
  saleValue, saleValueOfAll,
} from '../finance/balance';
import { drawBuyback, drawOfferWeeks, dueOffer, WEEKS_IN_MONTH } from '../finance/buyback';
import { costOf, ICardPlan, planPayment } from '../finance/card-payment';
import { drawCard } from '../finance/deck';
import { afterPrepayment, ILoanQuote, quoteLoan } from '../finance/loan';
import { settleMonth } from '../finance/settlement';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { PLAYER_NAMES_LIST } from '../models/constants/playerNamesList';
import { EVENT_TYPES_LIST } from '../models/event-type.model';
import {
  ALL_EVENTS_LIST, BIRTHDAY_EVENT_IDS, Event, IEvent, LIVING_COSTS_EVENT_ID, QUIET_WEEK_EVENT_ID, SALARY_EVENT_ID,
  SHORTFALL_EVENT_ID,
} from '../models/event.model';
import { GAME_GOALS_LIST } from '../models/goal.model';
import { IHistoryEntry } from '../models/history.model';
import { IIncome, LoanKind } from '../models/income.model';
import { IJob, JOBS_LIST } from '../models/job.model';
import { createEmptyPlayer, IPlayer } from '../models/player.model';
import { IHandover, ISaveGame, ISeat } from '../models/save-game.model';
import { GameSettingsService } from './game-settings.service';
import { HelperService } from './helper.service';
import { RandomService } from './random.service';
import { SaveService } from './save.service';

/** Why the game is not being saved right now; null when it is. */
export type SaveProblem = 'damaged' | 'newer' | 'unavailable' | 'failed' | 'conflict' | null;

const LOAN_NAMES: Record<LoanKind, string> = {
  purchase: 'Kredyt na zakupy',
  cash: 'Pożyczka gotówkowa',
  emergency: 'Kredyt awaryjny',
  legacy: 'Kredyt',
};

/** A cash loan that would make an open card affordable. */
export interface ICardLoanOffer {
  /** Exactly what is missing on the account. */
  shortfall: number;
  /** The smallest loan that covers it; the bank lends no less than its usual minimum. */
  minimum: number;
  /** Everything that may still be borrowed. */
  maximum: number;
}

/** Owns the state of the game and the order in which things happen; the arithmetic is in `finance/`. */
@Injectable({
  providedIn: 'root'
})
export class GameService {

  player$ = new BehaviorSubject<IPlayer>(createEmptyPlayer());
  currentEvent$ = new BehaviorSubject<IEvent>(new Event);
  totalIncomes$ = new BehaviorSubject<number>(0);
  totalExpenses$ = new BehaviorSubject<number>(0);
  totalAssets$ = new BehaviorSubject<number>(0);
  showInfoCardE$ = new EventEmitter<IIncome>();
  showNextTurnModalE$ = new EventEmitter<boolean>();
  /** True from the start of a turn until its card has been resolved. */
  turnPending$ = new BehaviorSubject<boolean>(false);
  handover$ = new BehaviorSubject<IHandover | null>(null);
  saveProblem$ = new BehaviorSubject<SaveProblem>(null);
  /** True when this session read a save written before the current economy. */
  loadedOldSave = false;

  /** Cards that can be drawn: the catalog without the fixed items and the birthdays. */
  eventList: ReadonlyArray<Readonly<IEvent>> =
    ALL_EVENTS_LIST.filter(e => e.id > 0 || e.id === QUIET_WEEK_EVENT_ID);
  /** This game's copy of the job catalog; the drawn job carries the player's drawn salary. */
  jobOffers: IJob[] = [];
  /** Everybody at the table, in turn order; `player$` publishes the one whose turn it is. */
  private seats: ISeat[] = [];
  currentSeat = 0;
  /** Weeks a player keeps the device. Counted also in solo play, where nothing changes hands. */
  turnLength = 1;
  /** Weeks already begun in the running turn. */
  private turnWeeks = 0;

  constructor(
    private helperService: HelperService,
    public settings: GameSettingsService,
    private randomService: RandomService,
    private saveService: SaveService,
  ) {
    const result = this.saveService.load();
    if (result.status === 'loaded') {
      this.loadedOldSave = result.migrated;
      this.restore(result.save);
      return;
    }

    this.setUpNewGame();
    if (result.status === 'empty') {
      this.save();
    } else {
      this.saveProblem$.next(result.status); // whatever is stored stays untouched
    }
  }

  get players(): IPlayer[] {
    return this.seats.map(seat => seat.player);
  }

  get winner(): IPlayer | undefined {
    return this.players.find(p => p.status === 'won');
  }

  /** The party ends when somebody reaches their dream, or when nobody is left. */
  get isOver(): boolean {
    return !!this.winner || this.players.every(p => p.status === 'bankrupt');
  }

  /** Whether the player shown may manage their money now (not while a card or a hand-over is open). */
  get canAct(): boolean {
    return !this.isOver && !this.handover$.value && !this.turnPending$.value && this.player$.value.status === 'playing';
  }

  /** Weeks the current player still has to play before the device goes to the next one. */
  get weeksLeftInTurn(): number {
    return Math.max(0, this.turnLength - this.turnWeeks + (this.turnPending$.value ? 1 : 0));
  }

  /** Throws the current game away. The screens ask the players to confirm first. */
  startNewGame(playerCount = 1, turnLength = this.settings.defaultTurnLength) {
    this.turnPending$.next(false);
    this.handover$.next(null);
    this.loadedOldSave = false;
    this.setUpNewGame(playerCount, turnLength);
    this.save(true);
  }

  /** While the characters are being prepared, shows the one to edit. Refused once the game has started. */
  selectSeat(index: number) {
    if (!this.isPlayerNewlyCreated() || !this.seats[index]) {
      return;
    }

    this.keepFormValuesUsable(this.player$.value);
    this.activate(index);
    this.save();
  }

  /** Moves time by a week and shows its card. Refused while anything else has to be done first. */
  startNewTurn(): boolean {
    if (!this.canAct || this.player$.value.insolvent) {
      return false;
    }
    // characters may have been prepared in any order, but the first player begins
    if (this.isPlayerNewlyCreated() && this.currentSeat !== 0) {
      this.keepFormValuesUsable(this.player$.value);
      this.activate(0);
    }
    this.turnPending$.next(true);
    this.turnWeeks++;

    const player = this.player$.value;

    this.keepFormValuesUsable(player);
    player.turnsPlayed++;
    player.appraisal = null;
    this.increasePlayerAge(player);
    this.planBuybacks(player);

    if (player.age.day === 1) {
      this.applyPayday(player);
    }
    this.settleStatus(player);

    if (player.status !== 'playing') {
      // the settlement ended the game for this player: there is no card this week
      this.turnPending$.next(false);
      this.passTurn();
      this.save();

      return true;
    }

    this.publish(player);
    const event = this.cardOfTheWeek(player);
    if (event.id > 0) {
      player.seenCards[event.id] = player.turnsPlayed;
    }

    this.currentEvent$.next(event);
    this.save(); // time, payday and the card are stored together, so a reload repeats none of them
    this.showNextTurnModalE$.emit(true);

    return true;
  }

  /** How the open card would be paid for; the screens show it before the decision. */
  cardPlan(): ICardPlan {
    const card = this.currentEvent$.value;
    const plan = planPayment(this.player$.value, card, this.settings.credit);
    // an offer to buy needs the thing to be still there
    const gone = card.effect === 'buyback' && !this.player$.value.assets.some(a => a.assetId === card.assetId);

    return gone ? { ...plan, possible: false } : plan;
  }

  /**
   * Resolves the open card, exactly once. Only an offer marked as rejectable can be rejected,
   * and only one that can be paid for can be accepted.
   */
  finishTurn(result: DialogResultEnum): boolean {
    const card = this.currentEvent$.value;
    const accepted = result === DialogResultEnum.Accept;
    if (!this.turnPending$.value || (!accepted && !card.isRejectable)) {
      return false;
    }
    const plan = this.cardPlan();
    if (accepted && !plan.possible) {
      return false;
    }
    this.turnPending$.next(false);

    const player = this.player$.value;
    this.cleanIsNewStatuses(player);

    const cashBefore = player.totalCash;
    const loan = accepted ? this.applyCard(player, card, plan) : undefined;

    // an accepted offer to buy is a sale, whatever brought it
    const kind = accepted && card.effect === 'buyback' ? 'sale' : 'card';
    const entry: Omit<IHistoryEntry, 'turn' | 'cashAfter' | 'debtAfter' | 'netWorthAfter'> =
      { kind, label: card.name, accepted, cashChange: player.totalCash - cashBefore };
    if (loan) {
      entry.instalment = loan.value;
    }
    this.record(player, entry);
    this.settleStatus(player);

    // the card's effects and the hand-over to the next player are stored together
    this.endWeek(player);
    this.save();

    return true;
  }

  creditLimit(player = this.player$.value): number {
    return creditLimit(player, this.settings.credit);
  }

  availableCredit(player = this.player$.value): number {
    return availableCredit(player, this.settings.credit);
  }

  /** Terms of a cash loan of this amount, or null when the bank would not lend it. */
  quoteCashLoan(amount: number): ILoanQuote | null {
    const rules = this.settings.credit;
    const allowed = Number.isInteger(amount) && amount >= rules.minimumCashLoan && amount <= this.availableCredit();

    return allowed ? quoteLoan(amount, rules.rates.cash, rules.terms) : null;
  }

  /** Terms of the loan that would finance a card. */
  quotePurchaseLoan(amount: number): ILoanQuote {
    return quoteLoan(amount, this.settings.credit.rates.purchase, this.settings.credit.terms);
  }

  /** A loan the player asks for; the money lands on the account. */
  borrow(amount: number): boolean {
    if (!this.canAct || !this.quoteCashLoan(amount)) {
      return false;
    }

    const player = this.player$.value;
    this.takeCashLoan(player, amount);
    this.afterMoneyOperation(player);

    return true;
  }

  /**
   * Offered only for an open offer that has to be paid in cash and cannot be yet; other offers
   * finance what is missing by themselves. Null when there is nothing to lend for.
   */
  cardLoan(): ICardLoanOffer | null {
    const card = this.currentEvent$.value;
    if (!this.turnPending$.value || !card.isRejectable || !card.cashOnly || this.cardPlan().possible) {
      return null;
    }

    const shortfall = this.cardPlan().cost - this.player$.value.totalCash;
    const minimum = Math.max(Math.ceil(shortfall), this.settings.credit.minimumCashLoan);
    const maximum = this.availableCredit();

    return minimum <= maximum ? { shortfall, minimum, maximum } : null;
  }

  /** Terms of the loan taken on the card, or null when the amount would not do. */
  quoteCardLoan(amount: number): ILoanQuote | null {
    const offer = this.cardLoan();
    const allowed = !!offer && Number.isInteger(amount) && amount >= offer.minimum && amount <= offer.maximum;

    return allowed ? quoteLoan(amount, this.settings.credit.rates.cash, this.settings.credit.terms) : null;
  }

  /**
   * A cash loan taken while the card stays open. The card is neither resolved nor drawn again; once the
   * money is there nothing more is missing, so it cannot be taken twice.
   */
  borrowForCard(amount: number): boolean {
    if (!this.quoteCardLoan(amount)) {
      return false;
    }

    const player = this.player$.value;
    this.takeCashLoan(player, amount);
    this.publish(player);
    this.save();

    return true;
  }

  /** What the contract would look like after this early repayment. */
  quotePrepayment(loanId: number, amount: number): { principal: number, instalment: number, months: number } | null {
    const loan = this.findLoan(loanId);
    if (!loan || !Number.isInteger(amount) || amount < 1 || amount > loan.principal!) {
      return null;
    }

    return afterPrepayment(loan.principal!, loan.rate!, loan.duration!, amount);
  }

  /** Repays part of one contract, or all of it. The term stays and the instalment drops. */
  prepay(loanId: number, amount: number): boolean {
    if (!this.canPrepay(loanId, amount)) {
      return false;
    }

    const player = this.player$.value;
    const loan = this.findLoan(loanId)!;
    const name = loan.name;
    const next = this.quotePrepayment(loanId, amount)!;
    player.totalCash -= amount;
    loan.principal = next.principal;
    if (loan.principal > 0) {
      loan.value = -next.instalment;
      loan.duration = next.months;
      this.record(player, { kind: 'prepay', label: name, cashChange: -amount });
    } else {
      player.expenses = player.expenses.filter(e => e !== loan);
      this.record(player, { kind: 'payoff', label: name, cashChange: -amount });
    }
    this.afterMoneyOperation(player);

    return true;
  }

  /**
   * The only rule deciding whether this much of a loan may be repaid now; the screens ask it too.
   * The cash has to cover the amount being repaid, not everything that is owed.
   */
  canPrepay(loanId: number, amount: number): boolean {
    const loan = this.findLoan(loanId);

    return this.canAct && !!loan && Number.isInteger(amount) && amount >= 1
      && amount <= loan.principal! && amount <= this.player$.value.totalCash;
  }

  canPayOffLoan(loanId: number): boolean {
    const loan = this.findLoan(loanId);

    return !!loan && this.canPrepay(loanId, loan.principal!);
  }

  /** Repays one contract in full. Does nothing, and returns false, when the rule does not allow it. */
  payOffLoan(loanId: number): boolean {
    return this.canPayOffLoan(loanId) && this.prepay(loanId, this.findLoan(loanId)!.principal!);
  }

  /** What selling an item brings now. */
  getSalePrice(asset: IIncome): number {
    return saleValue(asset, this.settings.saleShare);
  }

  /** Sells one item; its monthly income or upkeep ends. A loan taken to buy it stays. */
  sellAsset(assetId: number): boolean {
    return this.sellAssets([assetId]);
  }

  /** Sells several items in one operation: all of them, or none when any of them cannot be sold. */
  sellAssets(assetIds: number[]): boolean {
    const player = this.player$.value;
    const assets = [...new Set(assetIds)].map(id => player.assets.find(a => a.assetId === id && !a.unsellable));
    if (!this.canAct || !assets.length || assets.some(asset => !asset)) {
      return false;
    }

    assets.forEach(asset => {
      const price = this.getSalePrice(asset!);
      player.totalCash += price;
      this.removeAsset(player, asset!.assetId!);
      this.record(player, { kind: 'sale', label: asset!.name, cashChange: price });
    });
    this.afterMoneyOperation(player);

    return true;
  }

  /** The next player has the device in hand. */
  confirmHandover() {
    if (this.handover$.value) {
      this.handover$.next(null);
      this.publish(this.player$.value);
      this.save();
    }
  }

  /** Switches the job before the game starts and recalculates the starting finances from its salary. */
  chooseStartingJob(jobId: number) {
    const offer = this.jobOffers.find(job => job.id === jobId);
    if (!offer || !this.isPlayerNewlyCreated()) {
      return;
    }

    const player = this.player$.value;
    player.job = { ...offer };
    this.setStartingFinances(player);
    this.publish(player);
    this.save();
  }

  updatePlayerInfo(player: IPlayer) {
    this.keepFormValuesUsable(player);
    this.player$.next(player);
    this.save();
  }

  /** True until the first turn of the game, whoever is shown. */
  isPlayerNewlyCreated(): boolean {
    return this.seats.every(seat => seat.player.turnsPlayed === 0);
  }

  /** Data for the information card of a player's item. Always a copy of the catalog entry. */
  describeItem(item: IIncome): IEvent {
    const entry = ALL_EVENTS_LIST.find(e => e.id === item.relatedEventId);
    const event: IEvent = { ...entry ?? { id: 0, name: item.name, description: '', value: item.value } };

    if (item.type === IncomeTypeEnum.Loan) {
      return { id: event.id, name: item.name, description: entry ? 'Za: ' + entry.name : '', value: item.value };
    }

    // the player's own amounts: the salary drawn, the value of this copy of the item, its flows
    event.value = item.value;
    if (item.assetId !== undefined && this.player$.value.assets.includes(item)) {
      const flows = [...this.player$.value.incomes, ...this.player$.value.expenses]
        .filter(f => f.assetId === item.assetId);
      event.monthlyProfit = this.helperService.sumValues(flows);
    } else if (item.value !== 0) {
      event.monthlyProfit = item.value;
    }

    if (event.id === SALARY_EVENT_ID || event.id === LIVING_COSTS_EVENT_ID) {
      delete event.type; // a fixed item, not a card of any category
    }

    return event;
  }

  showInfoCard(value: IIncome) {
    this.showInfoCardE$.emit(value);
  }

  //////////////////////////////////////////////////////////////////
  /////////////////////                    /////////////////////////
  /////////////////////       PRIVATE      /////////////////////////
  /////////////////////                    /////////////////////////
  //////////////////////////////////////////////////////////////////

  /** The item goes, with its monthly income or upkeep; a loan taken to buy it stays. */
  private removeAsset(player: IPlayer, assetId: number) {
    player.assets = player.assets.filter(a => a.assetId !== assetId);
    player.incomes = player.incomes.filter(i => i.assetId !== assetId);
    player.expenses = player.expenses.filter(e => e.assetId !== assetId);
  }

  /** Returns the loan signed for the card, if any. */
  private applyCard(player: IPlayer, card: IEvent, plan: ICardPlan): IIncome | undefined {
    if (card.id > 0) {
      player.takenCards[card.id] = player.turnsPlayed;
    }

    const loan = plan.loan ? this.signLoan(player, plan.loan, 'purchase', card.name, card.id) : undefined;
    if (plan.cost) {
      player.totalCash -= plan.fromCash;
    } else if (card.value > 0) {
      player.totalCash += card.value;
    }

    if (card.effect === 'jobLoss') {
      player.unemployedPaydays = card.months!;
    }

    if (card.effect === 'buyback') {
      this.removeAsset(player, card.assetId!);
    }

    if (card.effect === 'subscription') {
      player.expenses.push({
        ...this.createItem(card, card.name, card.monthlyProfit!),
        type: IncomeTypeEnum.Subscription,
        duration: card.months,
      });

      return loan;
    }

    if (card.effect === 'contract') {
      player.incomes.push({ ...this.createItem(card, card.name, card.monthlyProfit!), duration: card.months });

      return loan;
    }

    const asset = card.asset ? this.createAsset(player, card) : undefined;
    const monthly = card.incomeOutcomes
      ? card.incomeOutcomes[this.randomService.random(card.incomeOutcomes.length - 1)]
      : card.monthlyProfit;

    if (monthly) {
      const prefix = !asset ? '' : monthly > 0 ? this.settings.incomeNamePrefix : this.settings.expenseNamePrefix;
      const flow = this.createItem(card, prefix + card.name, monthly);
      if (asset) {
        flow.assetId = asset.assetId;
      }
      (monthly > 0 ? player.incomes : player.expenses).push(flow);
    }

    return loan;
  }

  private createAsset(player: IPlayer, card: IEvent): IIncome {
    const value = card.valueOutcomes
      ? card.valueOutcomes[this.randomService.random(card.valueOutcomes.length - 1)]
      : card.assetValue ?? card.value;
    const paid = costOf(card);
    const asset = { ...this.createItem(card, card.name, value), assetId: ++player.assetsAcquired, paid };
    player.assets.push(asset);
    if (card.valueOutcomes) {
      // the real value was unknown until now
      player.appraisal = { name: card.name, paid, value };
    }

    return asset;
  }

  private createItem(event: IEvent, name: string, value: number): IIncome {
    return { name, value, isNew: true, relatedEventId: event.id };
  }

  private signLoan(player: IPlayer, amount: number, kind: Exclude<LoanKind, 'legacy'>,
    purpose: string, relatedEventId?: number): IIncome {
    const rate = this.settings.credit.rates[kind];
    const terms = quoteLoan(amount, rate, this.settings.credit.terms);

    const loan: IIncome = {
      name: kind === 'purchase' ? `${LOAN_NAMES[kind]}: ${purpose}` : LOAN_NAMES[kind],
      type: IncomeTypeEnum.Loan,
      loanKind: kind,
      loanId: ++player.loansTaken,
      borrowed: amount,
      principal: amount,
      rate,
      value: -terms.instalment,
      duration: terms.months,
      isNew: true,
    };
    if (relatedEventId !== undefined) {
      loan.relatedEventId = relatedEventId;
    }
    player.expenses.push(loan);

    return loan;
  }

  private takeCashLoan(player: IPlayer, amount: number) {
    const loan = this.signLoan(player, amount, 'cash', 'gotówka');
    player.totalCash += amount;
    this.record(player, {
      kind: 'loan', loanKind: 'cash', label: loan.name, cashChange: amount, instalment: loan.value,
    });
  }

  private applyPayday(player: IPlayer) {
    const month = settleMonth(player);
    this.record(player, {
      kind: 'payday',
      label: month.withoutSalary ? 'Opłaty bez wypłaty' : 'Wypłata i opłaty',
      incomes: month.incomes,
      expenses: month.expenses,
      instalments: month.instalments,
      interest: month.interest,
      withoutSalary: month.withoutSalary,
      cashChange: month.incomes + month.expenses,
    });
    month.finishedLoans.forEach(loan => this.record(player, { kind: 'loanEnd', label: loan.name, cashChange: 0 }));

    if (player.totalCash >= 0) {
      return;
    }

    this.grantEmergencyLoan(player);
    player.insolvent = player.totalCash < 0;
  }

  /** A tenth of the limit, or whatever is missing, within what may still be borrowed. */
  private grantEmergencyLoan(player: IPlayer) {
    const usual = Math.ceil(this.creditLimit(player) * this.settings.credit.emergencyLimitShare);
    const amount = Math.min(this.availableCredit(player), Math.max(usual, Math.ceil(-player.totalCash)));
    if (amount <= 0) {
      return;
    }

    const loan = this.signLoan(player, amount, 'emergency', '');
    player.totalCash += amount;
    this.record(player, {
      kind: 'loan', loanKind: 'emergency', label: loan.name, cashChange: amount, instalment: loan.value,
    });
  }

  /** Decides whether the dream has been reached, or whether nothing is left to cover a deficit. */
  private settleStatus(player: IPlayer) {
    if (player.status !== 'playing') {
      return;
    }

    const price = player.goal?.price ?? 0;
    if (price > 0 && dreamFunds(player) >= price) {
      player.status = 'won';
      player.insolvent = false;
      this.record(player, { kind: 'victory', label: player.goal!.name, cashChange: 0 });
    } else if (player.totalCash >= 0) {
      player.insolvent = false;
    } else if (player.insolvent && saleValueOfAll(player, this.settings.saleShare) < -player.totalCash) {
      player.insolvent = false;
      player.status = 'bankrupt';
      this.record(player, { kind: 'bankruptcy', label: 'Bankructwo', cashChange: 0 });
    }
  }

  private afterMoneyOperation(player: IPlayer) {
    this.settleStatus(player);
    // a turn that ran out while something still had to be sold ends with that sale
    if (player.status === 'bankrupt' || this.turnWeeks >= this.turnLength) {
      this.endWeek(player);
    } else {
      this.publish(player);
    }
    this.save();
  }

  /**
   * After a week has been resolved. The device moves on when the turn has run out or the player is out of
   * the game. In longer turns a player who has to sell something does that first; with weekly turns the
   * sale waits for their next one, as before.
   */
  private endWeek(player: IPlayer) {
    const ranOut = this.turnWeeks >= this.turnLength && !(this.turnLength > 1 && player.insolvent);
    if (player.status === 'playing' && !ranOut) {
      this.publish(player);
    } else {
      this.passTurn();
    }
  }

  /** Gives the turn to the next player still in the game; with more than one, the device changes hands. */
  private passTurn() {
    this.turnWeeks = 0;
    const next = this.seats
      .map((_, offset) => (this.currentSeat + 1 + offset) % this.seats.length)
      .find(index => this.seats[index].player.status === 'playing');

    if (this.isOver || next === undefined) {
      this.publish(this.player$.value);

      return;
    }

    if (next !== this.currentSeat) {
      this.handover$.next({ from: this.currentSeat });
    }
    this.activate(next);
  }

  /** An emptied number field gives `null`; before the start the calendar follows the edited age. */
  private keepFormValuesUsable(player: IPlayer) {
    const thisYear = new Date().getFullYear();

    if (!player.name.trim()) {
      player.name = `Gracz ${this.seats.findIndex(seat => seat.player === player) + 1}`;
    }

    if (player.goal && !(Number.isFinite(player.goal.price) && player.goal.price > 0)) {
      // a dream that costs nothing would be reached at once
      const catalogGoal = GAME_GOALS_LIST.find(g => g.id === player.goal!.id) ?? GAME_GOALS_LIST[0];
      player.goal.price = catalogGoal.price;
    }

    if (!this.isPlayerNewlyCreated()) {
      return;
    }

    if (Number.isInteger(player.age.year) && player.age.year > 0) {
      player.birthYear = thisYear - player.age.year;
    } else {
      player.age.year = thisYear - player.birthYear;
    }
  }

  private record(player: IPlayer, entry: Omit<IHistoryEntry, 'turn' | 'cashAfter' | 'debtAfter' | 'netWorthAfter'>) {
    player.history.push({
      ...entry, turn: player.turnsPlayed, cashAfter: player.totalCash,
      debtAfter: outstandingPrincipal(player), netWorthAfter: netWorth(player),
    });
  }

  private setUpNewGame(playerCount = 1, turnLength = this.settings.defaultTurnLength) {
    this.turnLength = Math.max(1, Math.floor(turnLength) || 1);
    this.turnWeeks = 0;
    this.seats = Array.from({ length: Math.max(1, Math.floor(playerCount) || 1) }, () => this.createSeat());
    this.activate(0);
    this.currentEvent$.next(new Event);
  }

  private activate(index: number) {
    const seat = this.seats[index];
    this.currentSeat = index;
    this.jobOffers = seat.jobOffers;
    this.publish(seat.player);
  }

  private restore(save: ISaveGame) {
    this.seats = save.seats;
    this.turnLength = save.turnLength;
    this.turnWeeks = save.turnWeeks;
    this.currentEvent$.next(save.currentEvent);
    this.turnPending$.next(save.turnPending);
    this.handover$.next(save.handover);
    this.activate(save.currentSeat);
  }

  private save(replace = false) {
    const problem = this.saveProblem$.value;
    if (!replace && problem !== null && problem !== 'failed') {
      return;
    }

    // the player page edits the object directly, so it may hold an emptied field at any save point
    this.keepFormValuesUsable(this.player$.value);

    const result = this.saveService.write({
      seats: this.seats,
      currentSeat: this.currentSeat,
      currentEvent: this.currentEvent$.value,
      turnPending: this.turnPending$.value,
      handover: this.handover$.value,
      turnLength: this.turnLength,
      turnWeeks: this.turnWeeks,
    }, replace);

    this.saveProblem$.next(result === 'saved' ? null : result);
  }

  private findLoan(loanId: number): IIncome | undefined {
    return loansOf(this.player$.value).find(e => e.loanId === loanId);
  }

  private publish(player: IPlayer) {
    this.totalIncomes$.next(monthlyIncome(player));
    this.totalExpenses$.next(monthlyExpenses(player));
    this.totalAssets$.next(this.helperService.sumValues(player.assets.filter(a => !a.unsellable)));
    this.player$.next(player);
  }

  private increasePlayerAge(player: IPlayer) {
    player.age.day += 7;
    if (player.age.day > (this.settings.turnDurationInDays * this.settings.paydayIntervalInWeeks)) {
      player.age.day = 1;
      player.age.month += 1;
    }

    if (player.age.month > 11) {
      player.age.year += 1;
      player.age.month = 0;
    }
  }

  /**
   * After a payday that left something to be sold there is no card: a further cost could put the deficit
   * out of reach of a sale before the player had any chance to make one.
   */
  private cardOfTheWeek(player: IPlayer): IEvent {
    if (player.insolvent) {
      return { ...ALL_EVENTS_LIST.find(e => e.id === SHORTFALL_EVENT_ID)! };
    }

    if (player.age.month === 0 && player.age.day === 1) {
      return this.getBirthDayEvent();
    }

    return this.plannedOffer(player) ?? this.drawEvent(player);
  }

  private drawEvent(player: IPlayer): IEvent {
    return drawCard(this.eventList, EVENT_TYPES_LIST, player, this.roll, this.settings.cardRepeatGap);
  }

  /** 0 for the first week of a game year, 47 for the last. */
  private weekOfYear(player: IPlayer): number {
    return player.age.month * WEEKS_IN_MONTH + (player.age.day - 1) / this.settings.turnDurationInDays;
  }

  /** Once a year. A game taken up in the middle of a year gets only what would still be ahead of it. */
  private planBuybacks(player: IPlayer): void {
    if (player.buybackPlan?.year === player.age.year) {
      return;
    }
    // the very first week of a party is already the second one of its year; nothing is lost for that
    const from = player.turnsPlayed === 1 ? 0 : this.weekOfYear(player);
    const weeks = drawOfferWeeks(this.settings.buyback, this.roll).filter(week => week >= from);

    player.buybackPlan = { year: player.age.year, weeks };
  }

  /**
   * The offer to buy planned for this week, instead of a drawn card. The planned week is used up even
   * when the player has nothing to sell.
   */
  private plannedOffer(player: IPlayer): IEvent | null {
    const plan = player.buybackPlan!;
    const due = dueOffer(plan.weeks, this.weekOfYear(player));
    if (due === undefined) {
      return null;
    }
    plan.weeks = plan.weeks.filter(week => week !== due);

    return drawBuyback(ALL_EVENTS_LIST, player, this.settings.buyback, this.roll);
  }

  private readonly roll = (from: number, to: number) => this.randomService.random(from, to);

  private getBirthDayEvent(): IEvent {
    const rate = this.settings.birthDayGiftRate;
    const deviation = 1 + this.randomService.random(-rate, rate);
    const id = BIRTHDAY_EVENT_IDS[this.randomService.random(1)];
    const event: IEvent = { ...ALL_EVENTS_LIST.find(e => e.id === id)! };
    event.value = Math.round((event.value * deviation) / 10) * 10;

    return event;
  }

  private cleanIsNewStatuses(player: IPlayer) {
    player.incomes.forEach(i => i.isNew = false);
    player.expenses.forEach(i => i.isNew = false);
    player.assets.forEach(i => i.isNew = false);
  }

  private createSeat(): ISeat {
    const player = createEmptyPlayer();
    player.name = PLAYER_NAMES_LIST[this.randomService.random(PLAYER_NAMES_LIST.length - 1)];

    const jobOffers = JOBS_LIST.map(job => ({ ...job }));
    const drawnJob = jobOffers[this.randomService.random(jobOffers.length - 1)];
    const drawnSalary = Math.floor(drawnJob.salary * this.randomService.random(0.8, 1.2) / 100) * 100;
    drawnJob.salary = Math.max(this.settings.minimumSalary, drawnSalary);
    player.job = { ...drawnJob };

    player.age = { year: this.randomService.random(20, 50), month: 0, day: 1, };
    player.birthYear = new Date().getFullYear() - player.age.year;

    player.goal = { ...GAME_GOALS_LIST[this.randomService.random(GAME_GOALS_LIST.length - 1)] };

    this.setStartingFinances(player);


    return { player, jobOffers };
  }

  private setStartingFinances(player: IPlayer) {
    const salary = player.job.salary;
    const livingCosts = -1 * salary * this.settings.initialPersonalExpensesRate;

    player.totalCash = salary;
    player.incomes = [this.createInitialItem(SALARY_EVENT_ID, salary)];
    player.expenses = [this.createInitialItem(LIVING_COSTS_EVENT_ID, livingCosts)];
  }

  private createInitialItem(eventId: number, amount: number): IIncome {
    const event = ALL_EVENTS_LIST.find(e => e.id === eventId)!;

    return this.createItem(event, event.name, amount);
  }
}
