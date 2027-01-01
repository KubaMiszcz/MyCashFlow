import { GameSettingsService } from './game-settings.service';
import { DialogResultEnum } from './../models/constants/dialog-result.enum';
import { EventType, EVENT_TYPES_LIST, IEventType } from './../models/event-type.model';
import { GAME_GOALS_LIST } from './../models/goal.model';
import { HelperService } from './helper.service';
import { IIncome } from './../models/income.model';
import { EventEmitter, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { IPlayer, createEmptyPlayer } from '../models/player.model';
import { IEvent, Event, ALL_EVENTS_LIST, SALARY_EVENT_ID, LIVING_COSTS_EVENT_ID } from './../models/event.model';
import { EventTypeEnum } from '../models/constants/event-type.enum';
import { IJob, JOBS_LIST } from '../models/job.model';
import { RandomService } from './random.service';
import { PLAYER_NAMES_LIST } from '../models/constants/playerNamesList';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { IHistoryEntry } from '../models/history.model';
import { ISaveGame, ISeat } from '../models/save-game.model';
import { SaveService } from './save.service';

/** Why the game is not being saved right now; null when it is. */
export type SaveProblem = 'damaged' | 'newer' | 'unavailable' | 'failed' | 'conflict' | null;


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
  saveProblem$ = new BehaviorSubject<SaveProblem>(null);

  eventList: ReadonlyArray<Readonly<IEvent>> = [];
  /** This game's copy of the job catalog; the drawn job carries the player's drawn salary. */
  jobOffers: IJob[] = [];
  /** Everybody at the table, in turn order; `player$` publishes the one whose turn it is. */
  private seats: ISeat[] = [];
  currentSeat = 0;

  constructor(
    private helperService: HelperService,
    private gameSettingsService: GameSettingsService,
    private randomService: RandomService,
    private saveService: SaveService,
  ) {
    this.eventList = ALL_EVENTS_LIST.filter(e => e.id > 0);

    const result = this.saveService.load();
    if (result.status === 'loaded') {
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

  /** Throws the current game away. The screens ask the players to confirm first. */
  startNewGame(playerCount = 1) {
    this.turnPending$.next(false);
    this.setUpNewGame(playerCount);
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

  /** Moves time by a week and shows its card. Refused while the previous card is unresolved. */
  startNewTurn(): boolean {
    if (this.turnPending$.value) {
      return false;
    }
    // characters may have been prepared in any order, but the first player begins
    if (this.isPlayerNewlyCreated() && this.currentSeat !== 0) {
      this.keepFormValuesUsable(this.player$.value);
      this.activate(0);
    }
    this.turnPending$.next(true);

    const player = this.player$.value;

    this.keepFormValuesUsable(player);
    player.turnsPlayed++;
    this.increasePlayerAge(player);

    if (player.age.day === 1) {
      this.applyPayday(player);
      this.settleLoanInstalments(player);
      this.updateAndPublishTotalAmounts(player);
    }

    this.player$.next(player);

    const event = (player.age.month === 0 && player.age.day === 1) ? this.getBirthDayEvent() : this.drawEvent();

    this.currentEvent$.next(event);
    this.save(); // time, payday and the card are stored together, so a reload repeats none of them
    this.showNextTurnModalE$.emit(true);

    return true;
  }

  /** Resolves the open card, exactly once. Only an offer marked as rejectable can be rejected. */
  finishTurn(result: DialogResultEnum): boolean {
    const currentEvent = this.currentEvent$.value;
    const refused = result === DialogResultEnum.Reject && !currentEvent.isRejectable;
    if (!this.turnPending$.value || refused) {
      return false;
    }
    this.turnPending$.next(false);

    const player = this.player$.value;
    this.cleanIsNewStatuses(player);

    const cashBefore = player.totalCash;
    const loansBefore = player.loansTaken;
    const accepted = result === DialogResultEnum.Accept;
    if (accepted) {
      this.handleWithCurrentEvent(player, currentEvent);
    }

    const entry: Omit<IHistoryEntry, 'turn' | 'cashAfter'> =
      { kind: 'card', label: currentEvent.name, accepted, cashChange: player.totalCash - cashBefore };
    if (player.loansTaken > loansBefore) {
      entry.instalment = this.findLoan(player.loansTaken)!.value;
    }
    this.record(player, entry);

    // the card's effects and the hand-over to the next player are stored together
    this.activate((this.currentSeat + 1) % this.seats.length);
    this.save();

    return true;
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
    this.updateAndPublishTotalAmounts(player);
    this.player$.next(player);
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
    const event: IEvent = { ...ALL_EVENTS_LIST.find(e => e.id === item.relatedEventId)! };

    if (event.id === SALARY_EVENT_ID || event.id === LIVING_COSTS_EVENT_ID) {
      event.value = item.value;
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

  /** What is still owed on a loan: all of its remaining instalments. */
  getLoanPayoffAmount(loan: IIncome): number {
    return Math.abs(loan.value * (loan.duration ?? 0));
  }

  /** The only rule deciding whether a loan may be repaid early; the screens ask it too. */
  canPayOffLoan(loanId: number): boolean {
    const loan = this.findLoan(loanId);
    const availableCash = this.player$.value.totalCash * (1 - this.gameSettingsService.personalExpensesRate);

    return !!loan && availableCash > this.getLoanPayoffAmount(loan);
  }

  /** Repays one contract in full. Does nothing, and returns false, when the rule does not allow it. */
  payOffLoan(loanId: number): boolean {
    if (!this.canPayOffLoan(loanId)) {
      return false;
    }

    const player = this.player$.value;
    const loan = this.findLoan(loanId)!;
    const amount = this.getLoanPayoffAmount(loan);
    player.totalCash -= amount;
    player.expenses = player.expenses.filter(e => e !== loan);
    this.record(player, { kind: 'payoff', label: loan.name, cashChange: -amount });

    this.updateAndPublishTotalAmounts(player);
    this.player$.next(player);
    this.save();

    return true;
  }






  //////////////////////////////////////////////////////////////////
  /////////////////////                    /////////////////////////
  /////////////////////       PRIVATE      /////////////////////////
  /////////////////////                    /////////////////////////
  //////////////////////////////////////////////////////////////////

  /** An emptied number field gives `null`; before the start the calendar follows the edited age. */
  private keepFormValuesUsable(player: IPlayer) {
    const thisYear = new Date().getFullYear();

    if (player.goal && !Number.isFinite(player.goal.price)) {
      player.goal.price = 0;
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

  private record(player: IPlayer, entry: Omit<IHistoryEntry, 'turn' | 'cashAfter'>) {
    player.history.push({ ...entry, turn: player.turnsPlayed, cashAfter: player.totalCash });
  }

  private setUpNewGame(playerCount = 1) {
    this.seats = Array.from({ length: Math.max(1, Math.floor(playerCount) || 1) }, () => this.createSeat());
    this.activate(0);
    this.currentEvent$.next(this.drawEvent());
  }

  private activate(index: number) {
    const seat = this.seats[index];
    this.currentSeat = index;
    this.jobOffers = seat.jobOffers;
    this.updateAndPublishTotalAmounts(seat.player);
    this.player$.next(seat.player);
  }

  private restore(save: ISaveGame) {
    this.seats = save.seats;
    this.currentEvent$.next(save.currentEvent);
    this.turnPending$.next(save.turnPending);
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
    }, replace);

    this.saveProblem$.next(result === 'saved' ? null : result);
  }

  private findLoan(loanId: number): IIncome | undefined {
    return this.player$.value.expenses.find(e => e.type === IncomeTypeEnum.Loan && e.loanId === loanId);
  }

  private updateAndPublishTotalAmounts(player: IPlayer) {
    this.totalIncomes$.next(this.helperService.sumValues(player.incomes));
    this.totalExpenses$.next(this.helperService.sumValues(player.expenses));
    this.totalAssets$.next(this.helperService.sumValues(player.assets));
  }

  private increasePlayerAge(player: IPlayer) {
    player.age.day += 7;
    if (player.age.day > (this.gameSettingsService.turnDurationInDays * this.gameSettingsService.paydayIntervalInWeeks)) {
      player.age.day = 1;
      player.age.month += 1;
    }

    if (player.age.month > 11) {
      player.age.year += 1;
      player.age.month = 0;
    }
  }

  private getBirthDayEvent() {
    const rate = this.gameSettingsService.birthDayGiftRate;
    const deviation = 1 + this.randomService.random(-rate, rate);
    const event = { ...ALL_EVENTS_LIST.filter(e => e.id === -3 || e.id === -4)[this.randomService.random(1)], };
    const gift = Math.round((event.value * deviation) / 10) * 10;
    event.value = gift;

    return event;
  }

  private cleanIsNewStatuses(player: IPlayer) {
    player.incomes.forEach(i => i.isNew = false);
    player.expenses.forEach(i => i.isNew = false);
    player.assets.forEach(i => i.isNew = false);
  }

  private handleWithCurrentEvent(player: IPlayer, currentEvent: IEvent) {
    switch (currentEvent.type) {
      case EventTypeEnum.SmallDeal:
        this.handleWithDeal(player, currentEvent);
        break;

      case EventTypeEnum.BigDeal:
        this.handleWithDeal(player, currentEvent);
        break;

      case EventTypeEnum.Event:
        player.totalCash += currentEvent.value;
        break;

      case EventTypeEnum.Purchase:
        if (this.hasPlayerEnoughCash(player, currentEvent)) {
          player.totalCash -= currentEvent.value;
        } else {
          player.expenses.push(this.createNewLoan(player, currentEvent));
        }

        player.assets.push(this.createAsset(currentEvent));
        break;

      case EventTypeEnum.SpecialEvent:
        break;

      default:
        break;
    }
  }

  private applyPayday(player: IPlayer) {
    const totalIncomes = this.helperService.sumValues(player.incomes);
    const totalExpenses = this.helperService.sumValues(player.expenses);

    player.totalCash += totalIncomes + totalExpenses;
    this.record(player, {
      kind: 'payday', label: 'Wypłata i opłaty',
      incomes: totalIncomes, expenses: totalExpenses, cashChange: totalIncomes + totalExpenses,
    });
  }

  private handleWithDeal(player: IPlayer, currentEvent: IEvent) {
    if (this.hasPlayerEnoughCash(player, currentEvent)) {
      player.totalCash -= currentEvent.value;
    } else {
      player.expenses.push(this.createNewLoan(player, currentEvent));
    }

    if (currentEvent.monthlyProfit) {
      if (currentEvent.monthlyProfit > 0) {
        player.incomes.push(this.createCashFlow(currentEvent));
      }
      if (currentEvent.monthlyProfit < 0) {
        player.expenses.push(this.createCashFlow(currentEvent));
      }
    }

    player.assets.push(this.createAsset(currentEvent));
  }

  /** What the player owns, valued at what was paid for it. */
  private createAsset(event: IEvent): IIncome {
    return this.createItem(event, event.name, event.value);
  }

  /** What an asset brings in or takes out every month. */
  private createCashFlow(event: IEvent): IIncome {
    const amount = event.monthlyProfit!;
    const prefix = amount > 0 ? this.gameSettingsService.incomeNamePrefix : this.gameSettingsService.expenseNamePrefix;

    return this.createItem(event, prefix + event.name, amount);
  }

  private createItem(event: IEvent, name: string, value: number): IIncome {
    return { name, value, isNew: true, relatedEventId: event.id };
  }

  private drawEvent(): IEvent {
    let list: ReadonlyArray<Readonly<IEvent>>;
    do {
      // A category is drawn per entry (see E1.4), so in rare cases nothing matches; draw again.
      list = this.eventList.filter(e => e.type === this.drawEventType().type);
    } while (!list.length);

    return { ...list[this.randomService.random(list.length - 1)] };
  }

  private drawEventType(): IEventType {
    const probabilitySum = this.helperService.sumProperties(EVENT_TYPES_LIST, 'probabilityRate');
    const typeHit = this.randomService.random(0.001, probabilitySum - 1);

    let drawedType = new EventType();
    let low = 0;
    let high = 0;

    EVENT_TYPES_LIST.forEach(t => {
      high = low + t.probabilityRate;
      if (typeHit > low && typeHit <= high) {
        drawedType = t;
      }
      low = high;
    });

    return drawedType;
  }

  private hasPlayerEnoughCash(player: IPlayer, currentEvent: IEvent) {
    return ((player.totalCash / 2) - currentEvent.value) > 0;
  }

  private createSeat(): ISeat {
    const player = createEmptyPlayer();
    player.name = PLAYER_NAMES_LIST[this.randomService.random(PLAYER_NAMES_LIST.length - 1)];

    const jobOffers = JOBS_LIST.map(job => ({ ...job }));
    const drawnJob = jobOffers[this.randomService.random(jobOffers.length - 1)];
    drawnJob.salary = Math.floor(drawnJob.salary * this.randomService.random(0.8, 1.2) / 100) * 100;
    player.job = { ...drawnJob };

    player.age = { year: this.randomService.random(20, 50), month: 0, day: 1, };
    player.birthYear = new Date().getFullYear() - player.age.year;

    player.goal = { ...GAME_GOALS_LIST[this.randomService.random(GAME_GOALS_LIST.length - 1)] };

    this.setStartingFinances(player);


    return { player, jobOffers };
  }

  private setStartingFinances(player: IPlayer) {
    const salary = player.job.salary;
    const livingCosts = -1 * salary * this.gameSettingsService.initialPersonalExpensesRate;

    player.totalCash = salary;
    player.incomes = [this.createInitialItem(SALARY_EVENT_ID, salary)];
    player.expenses = [this.createInitialItem(LIVING_COSTS_EVENT_ID, livingCosts)];
  }

  private createInitialItem(eventId: number, amount: number): IIncome {
    const event = ALL_EVENTS_LIST.find(e => e.id === eventId)!;

    return this.createItem(event, event.name, amount);
  }

  private createNewLoan(player: IPlayer, currentEvent: IEvent) {
    const loanValue = Math.round(currentEvent.value * (1 + this.gameSettingsService.loanDefaultInterestRate));
    const installment = Math.round(loanValue / this.gameSettingsService.loanDefaultDurationForSmallDeal);
    const duration = this.gameSettingsService.loanDefaultDurationForSmallDeal;

    const loan: IIncome = {
      name: 'Kredyt na ' + loanValue + ' za ' + currentEvent.name + ' (' + duration + 'mcy)',
      type: IncomeTypeEnum.Loan,
      loanId: ++player.loansTaken,
      value: -1 * installment,
      isNew: true,
      duration: duration,
      relatedEventId: currentEvent.id,
    };

    return loan;
  }

  /** Counts the instalment just paid and drops the contracts that have been repaid in full. */
  private settleLoanInstalments(player: IPlayer) {
    player.expenses.filter(e => e.type === IncomeTypeEnum.Loan).forEach(loan => {
      loan.duration = (loan.duration ?? 0) - 1;
      loan.name = this.updateLoanSuffix(loan);
      if (loan.duration <= 0) {
        this.record(player, { kind: 'loanEnd', label: loan.name, cashChange: 0 });
      }
    });

    player.expenses = player.expenses.filter(e => e.type !== IncomeTypeEnum.Loan || (e.duration ?? 0) > 0);
  }

  private updateLoanSuffix(loan: IIncome) {
    const name = loan.name.replace(/\s*\(\d+(mcy|mce|mc)\)$/, '');
    const ending = (loan.duration ?? 0) > 4 ? 'mcy'
      : (loan.duration ?? 0) > 1 ? 'mce' : 'mc';

    return name + ' (' + loan.duration + ending + ')';
  }
}
