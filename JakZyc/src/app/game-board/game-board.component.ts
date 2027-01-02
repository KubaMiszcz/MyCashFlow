import { IIncome } from './../models/income.model';
import { IPlayer } from './../models/player.model';
import { SALARY_EVENT_ID } from './../models/event.model';
import { GameService } from './../services/game.service';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { SaleNoticeModalComponent } from '../sale-notice-modal/sale-notice-modal.component';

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
  /** Things ticked for sale (`assetId`). */
  readonly selected = new Set<number>();
  private selectionOwner?: IPlayer;
  private modalService = inject(NgbModal);

  @ViewChild('saleNotice') saleNotice!: SaleNoticeModalComponent;

  constructor(
    private gameService: GameService,
  ) { }

  ngOnInit(): void {
    this.subscriptions.add(this.gameService.player$.subscribe(e => {
      this.player = e;
      this.tidySelection(e);
    }));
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

  get selectedPrice(): number {
    return this.selectedThings.reduce((total, asset) => total + this.gameService.getSalePrice(asset), 0);
  }

  onPick(assetId: number) {
    if (!this.selected.delete(assetId)) {
      this.selected.add(assetId);
    }
  }

  /** Sells what is ticked, without asking again, and says what was sold. */
  sellSelected() {
    // a dialog that is already open means a second press of the same button
    if (!this.gameService.canAct || this.modalService.hasOpenModals()) {
      return;
    }
    const things = this.selectedThings;
    if (!things.length) {
      this.saleNotice.showNothingSelected();

      return;
    }
    const sold = things.map(asset => ({ name: asset.name, price: this.gameService.getSalePrice(asset) }));
    if (this.gameService.sellAssets(things.map(asset => asset.assetId!))) {
      this.selected.clear();
      this.saleNotice.showSold(sold);
    }
  }

  private get selectedThings(): IIncome[] {
    return this.player.assets.filter(asset => !asset.unsellable && this.selected.has(asset.assetId!));
  }

  /** Ticks belong to one player and to things they still have; numbers of things repeat between players. */
  private tidySelection(player: IPlayer) {
    if (player !== this.selectionOwner) {
      this.selectionOwner = player;
      this.selected.clear();
    }
    this.selected.forEach(id => {
      if (!player.assets.some(asset => asset.assetId === id && !asset.unsellable)) {
        this.selected.delete(id);
      }
    });
  }

  onIncomeClick(value: IIncome) {
    this.gameService.showInfoCard(value);
  }

}
