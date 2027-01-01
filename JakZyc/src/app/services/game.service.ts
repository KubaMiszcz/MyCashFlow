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

  eventList: ReadonlyArray<Readonly<IEvent>> = [];
  /** This game's copy of the job catalog; the drawn job carries the player's drawn salary. */
  jobOffers: IJob[] = [];

  constructor(
    private helperService: HelperService,
    private gameSettingsService: GameSettingsService,
    private randomService: RandomService,
  ) {
    this.createNewPlayer();
    this.eventList = ALL_EVENTS_LIST.filter(e => e.id > 0);
    this.updateAndPublishTotalAmounts(this.player$.value);

    this.gameSettingsService.dateYearToPlayerAgeInterval = new Date().getFullYear() - this.player$.value.age.year;

    this.currentEvent$.next(this.drawEvent());
  }

  /** Moves time by a week and shows its card. Refused while the previous card is unresolved. */
  startNewTurn(): boolean {
    if (this.turnPending$.value) {
      return false;
    }
    this.turnPending$.next(true);

    const player = this.player$.value;

    this.increasePlayerAge(player);

    if (player.age.day === 1) {
      this.applyPayday(player);
      this.settleLoanInstalments(player);
      this.updateAndPublishTotalAmounts(player);
    }

    this.player$.next(player);

    const event = (player.age.month === 0 && player.age.day === 1) ? this.getBirthDayEvent() : this.drawEvent();

    this.currentEvent$.next(event);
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

    if (result === DialogResultEnum.Accept) {
      this.handleWithCurrentEvent(player, currentEvent);
    }

    this.updateAndPublishTotalAmounts(player);

    this.player$.next(player);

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
  }

  updatePlayerInfo(player: IPlayer) {
    this.player$.next(player);
  }

  isPlayerNewlyCreated(): boolean {
    const player = this.player$.value;

    return (player.age.month === 0)
      && (player.age.day === 1)
      && (player.assets?.length === 0)
      && (player.incomes?.length === 1)
      && (player.expenses?.length === 1)
      && (player.totalCash === player.job.salary);
  }

  /** Data for the information card of a player's item. Always a copy of the catalog entry. */
  describeItem(item: IIncome): IEvent {
    const event: IEvent = { ...ALL_EVENTS_LIST.find(e => e.id === item.relatedEventId)! };

    if (event.id === SALARY_EVENT_ID || event.id === LIVING_COSTS_EVENT_ID) {
      event.value = item.value;
      event.monthlyProfit = item.value;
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
    player.totalCash -= this.getLoanPayoffAmount(loan);
    player.expenses = player.expenses.filter(e => e !== loan);

    this.updateAndPublishTotalAmounts(player);
    this.player$.next(player);

    return true;
  }






  //////////////////////////////////////////////////////////////////
  /////////////////////                    /////////////////////////
  /////////////////////       PRIVATE      /////////////////////////
  /////////////////////                    /////////////////////////
  //////////////////////////////////////////////////////////////////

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

        player.assets.push(this.convertEventToNewlyAddedIncome(currentEvent, false));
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
  }

  private handleWithDeal(player: IPlayer, currentEvent: IEvent) {
    if (this.hasPlayerEnoughCash(player, currentEvent)) {
      player.totalCash -= currentEvent.value;
    } else {
      player.expenses.push(this.createNewLoan(player, currentEvent));
    }

    if (currentEvent.monthlyProfit) {
      if (currentEvent.monthlyProfit > 0) {
        player.incomes.push(this.convertEventToNewlyAddedIncome(currentEvent, true));
      }
      if (currentEvent.monthlyProfit < 0) {
        player.expenses.push(this.convertEventToNewlyAddedIncome(currentEvent, true));
      }
    }

    player.assets.push(this.convertEventToNewlyAddedIncome(currentEvent, false));
  }

  private convertEventToNewlyAddedIncome(currentEvent: IEvent, withPrefix: boolean): IIncome {
    return {
      name: (withPrefix ? this.getPrefix(currentEvent) : '') + currentEvent.name,
      value: currentEvent.monthlyProfit ?? currentEvent.value,
      isNew: true,
      relatedEventId: currentEvent.id,
    };
  }

  private getPrefix(currentEvent: IEvent): string {
    if (currentEvent.monthlyProfit) {
      if (currentEvent.monthlyProfit > 0) {
        return this.gameSettingsService.incomeNamePrefix;
      }

      return this.gameSettingsService.expenseNamePrefix;
    }

    return '';
  }

  private drawEvent(): IEvent {
    const list = this.eventList.filter(e => e.type === this.drawEventType().type);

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

  private createNewPlayer() {
    const player = createEmptyPlayer();
    player.name = PLAYER_NAMES_LIST[this.randomService.random(PLAYER_NAMES_LIST.length - 1)];

    this.jobOffers = JOBS_LIST.map(job => ({ ...job }));
    const drawnJob = this.jobOffers[this.randomService.random(this.jobOffers.length - 1)];
    drawnJob.salary = Math.floor(drawnJob.salary * this.randomService.random(0.8, 1.2) / 100) * 100;
    player.job = { ...drawnJob };

    player.age = { year: this.randomService.random(20, 50), month: 0, day: 1, };

    player.goal = { ...GAME_GOALS_LIST[this.randomService.random(GAME_GOALS_LIST.length - 1)] };

    this.setStartingFinances(player);

    this.player$.next(player);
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

    return this.convertEventToNewlyAddedIncome({ ...event, value: amount, monthlyProfit: amount }, false);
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
