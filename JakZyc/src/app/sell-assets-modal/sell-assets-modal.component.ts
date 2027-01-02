import { ChangeDetectionStrategy, Component, inject, ViewChild } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

import { IEvent } from '../models/event.model';
import { IIncome } from '../models/income.model';
import { GameService } from '../services/game.service';

/** A thing on the list, with what is shown about it. */
interface IRow {
  asset: IIncome;
  price: number;
  card: IEvent;
}

/** Selling several things in one go, on the same terms as selling one from its card. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sell-assets-modal',
  templateUrl: './sell-assets-modal.component.html',
  styleUrls: ['./sell-assets-modal.component.scss']
})
export class SellAssetsModalComponent {
  private gameService = inject(GameService);
  private modalService = inject(NgbModal);

  @ViewChild('dialog') dialog: any;
  private modalRef?: NgbModalRef;

  rows: IRow[] = [];
  readonly selected = new Set<number>();
  /** Rows whose details are unfolded. */
  readonly unfolded = new Set<number>();

  open() {
    this.rows = this.gameService.player$.value.assets
      .filter(asset => !asset.unsellable && asset.assetId !== undefined)
      .map(asset => ({
        asset, price: this.gameService.getSalePrice(asset), card: this.gameService.describeItem(asset),
      }));
    this.selected.clear();
    this.unfolded.clear();
    this.modalRef = this.modalService.open(this.dialog, { ariaLabelledBy: 'sell-assets-title', scrollable: true });
  }

  close() {
    this.modalRef?.close();
    this.modalRef = undefined;
  }

  get allSelected(): boolean {
    return this.rows.length > 0 && this.selected.size === this.rows.length;
  }

  get selectedValue(): number {
    return this.sum(row => row.asset.value);
  }

  get selectedPrice(): number {
    return this.sum(row => row.price);
  }

  toggle(id: number) {
    if (!this.selected.delete(id)) {
      this.selected.add(id);
    }
  }

  toggleAll() {
    if (this.allSelected) {
      this.selected.clear();
    } else {
      this.rows.forEach(row => this.selected.add(row.asset.assetId!));
    }
  }

  toggleDetails(id: number) {
    if (!this.unfolded.delete(id)) {
      this.unfolded.add(id);
    }
  }

  /** The dialog closes with the sale, so the same things cannot be sold from it again. */
  sell() {
    if (this.selected.size && this.modalRef) {
      this.gameService.sellAssets([...this.selected]);
      this.close();
    }
  }

  private sum(of: (row: IRow) => number): number {
    return this.rows.filter(row => this.selected.has(row.asset.assetId!)).reduce((total, row) => total + of(row), 0);
  }
}
