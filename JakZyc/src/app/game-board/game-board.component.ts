import { IIncome } from './../models/income.model';
import { IPlayer } from './../models/player.model';
import { SALARY_EVENT_ID } from './../models/event.model';
import { GameService } from './../services/game.service';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject, TemplateRef, ViewChild } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { Panel } from '../board-summary/board-summary.component';
import { SaleNoticeModalComponent } from '../sale-notice-modal/sale-notice-modal.component';

const PANEL_TITLES: Record<Panel, string> = {
  player: 'Gracz', expenses: 'Wydatki', incomes: 'Przychody', assets: 'Majątek',
};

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
  /** The panel shown in a dialog, opened from the summary of a phone. */
  shownPanel?: Panel;
  private panelRef?: NgbModalRef;

  @ViewChild('saleNotice') saleNotice!: SaleNoticeModalComponent;
  @ViewChild('panelDialog') panelDialog!: TemplateRef<unknown>;

  constructor(
    private gameService: GameService,
  ) { }

  ngOnInit(): void {
    this.subscriptions.add(this.gameService.player$.subscribe(e => {
      this.player = e;
      this.tidySelection(e);
    }));
    // nothing of one player stays on the screen for the next one
    this.subscriptions.add(this.gameService.handover$.subscribe(handover => {
      if (handover) {
        this.closePanel();
      }
    }));
    this.subscriptions.add(this.gameService.totalIncomes$.subscribe(e => this.totalIncomes = e));
    this.subscriptions.add(this.gameService.totalExpenses$.subscribe(e => this.totalExpenses = e));
    this.subscriptions.add(this.gameService.totalAssets$.subscribe(e => this.totalAssets = e));
  }

  ngOnDestroy(): void {
    this.closePanel();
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

  get panelTitle(): string {
    return this.shownPanel ? PANEL_TITLES[this.shownPanel] : '';
  }

  openPanel(panel: Panel) {
    if (this.panelRef) {
      return;
    }
    this.shownPanel = panel;
    const ref = this.modalService.open(this.panelDialog, { ariaLabelledBy: 'panel-title', windowClass: 'panel-modal' });
    const forget = () => {
      if (this.panelRef === ref) {
        this.panelRef = undefined;
      }
    };
    this.panelRef = ref;
    ref.result.then(forget, forget);
  }

  private closePanel() {
    this.panelRef?.dismiss();
    this.panelRef = undefined;
  }

  onPick(assetId: number) {
    if (!this.selected.delete(assetId)) {
      this.selected.add(assetId);
    }
  }

  /** Sells what is ticked, without asking again, and says what was sold. */
  sellSelected() {
    // the dialog about a sale is still there: this is a second press of the same button
    if (!this.gameService.canAct || this.saleNotice.isOpen) {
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
