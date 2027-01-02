import { IIncome } from './../models/income.model';
import { IPlayer } from './../models/player.model';
import { SALARY_EVENT_ID } from './../models/event.model';
import { GameService } from './../services/game.service';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-game-board',
  templateUrl: './game-board.component.html',
  styleUrls: ['./game-board.component.scss']
})
export class GameBoardComponent implements OnInit, OnDestroy {
  private subscriptions = new Subscription();
  player: IPlayer;
  totalIncomes = 0;
  totalExpenses = 0;
  totalAssets = 0;

  constructor(
    private gameService: GameService,
  ) { }

  ngOnInit(): void {
    this.subscriptions.add(this.gameService.player$.subscribe(e => this.player = e));
    this.subscriptions.add(this.gameService.totalIncomes$.subscribe(e => this.totalIncomes = e));
    this.subscriptions.add(this.gameService.totalExpenses$.subscribe(e => this.totalExpenses = e));
    this.subscriptions.add(this.gameService.totalAssets$.subscribe(e => this.totalAssets = e));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  /** The incomes as they will be paid: a suspended salary is listed with nothing, like in the total. */
  get incomes(): IIncome[] {
    return !this.player.unemployedPaydays ? this.player.incomes : this.player.incomes.map(income =>
      income.relatedEventId === SALARY_EVENT_ID ? { ...income, name: `${income.name} (wstrzymana)`, value: 0 } : income);
  }

  get canSell(): boolean {
    return this.gameService.canAct;
  }

  onIncomeClick(value: IIncome) {
    this.gameService.showInfoCard(value);
  }

}
