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
  icomeTypes = IncomeTypeEnum;

  onRowClick(value: IIncome) {
    this.rowClick.emit(value);
  }
}
