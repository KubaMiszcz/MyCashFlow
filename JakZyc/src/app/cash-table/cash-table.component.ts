import { IncomeTypeEnum } from './../models/constants/income-type.enum';
import { IIncome } from './../models/income.model';
import { Component, Input, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-cash-table',
  templateUrl: './cash-table.component.html',
  styleUrls: ['./cash-table.component.scss']
})
export class CashTableComponent {
  @Input() title = '';
  @Input() list: IIncome[] = [];
  @Input() totalAmount = 0;
  @Output() rowClick = new EventEmitter<IIncome>();
  /** The table of things: sellable rows are marked and the footer offers to sell several at once. */
  @Input() forSale = false;
  /** False while nothing may be done with money, for example under an open card. */
  @Input() canSell = true;
  @Output() sellMany = new EventEmitter<void>();
  icomeTypes = IncomeTypeEnum;

  isSellable(item: IIncome): boolean {
    return this.forSale && !item.unsellable && item.assetId !== undefined;
  }

  get hasSellable(): boolean {
    return this.list.some(item => this.isSellable(item));
  }

  onRowClick(value: IIncome) {
    this.rowClick.emit(value);
  }
}
