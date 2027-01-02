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
  /** The table of things: sellable rows can be ticked and the footer sells what is ticked. */
  @Input() forSale = false;
  /** False while nothing may be done with money, for example under an open card. */
  @Input() canSell = true;
  /** The ticked things (`assetId`) and what selling them brings; the owner of the list keeps them. */
  @Input() selected: ReadonlySet<number> = new Set();
  @Input() selectedPrice = 0;
  @Output() pick = new EventEmitter<number>();
  @Output() sellSelected = new EventEmitter<void>();
  icomeTypes = IncomeTypeEnum;

  isSellable(item: IIncome): boolean {
    return this.forSale && !item.unsellable && item.assetId !== undefined;
  }

  onRowClick(value: IIncome) {
    this.rowClick.emit(value);
  }
}
