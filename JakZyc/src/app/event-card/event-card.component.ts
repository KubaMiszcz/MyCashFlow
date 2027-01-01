import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

import { ICardPlan } from '../finance/card-payment';
import { ILoanQuote } from '../finance/loan';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { EventTypeEnum } from '../models/constants/event-type.enum';
import { Event, IEvent } from '../models/event.model';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-event-card',
  templateUrl: './event-card.component.html',
  styleUrls: ['./event-card.component.scss']
})
export class EventCardComponent {
  @Input() event: IEvent = new Event();
  /** How accepting the card would be paid for. */
  @Input() plan: ICardPlan | null = null;
  /** Terms of the loan in the plan, if there is one. */
  @Input() quote: ILoanQuote | null = null;
  /** Money on the account before the decision. */
  @Input() cash = 0;
  @Input() disabled = false;
  @Output() result = new EventEmitter<DialogResultEnum>();

  /** What the big figure on the card stands for. */
  get amountLabel(): string {
    if (this.event.asset && this.event.type === EventTypeEnum.Event) {
      return 'Dostajesz rzecz o wartości';
    }
    if (this.event.type === EventTypeEnum.Event) {
      return this.event.value < 0 ? 'Koszt' : 'Dostajesz';
    }

    return 'Cena';
  }

  get amount(): number {
    return this.event.asset && this.event.type === EventTypeEnum.Event
      ? this.event.assetValue!
      : Math.abs(this.event.value);
  }

  get acceptLabel(): string {
    const paying = this.event.isRejectable && (this.plan?.cost ?? 0) > 0;
    if (paying) {
      // a trip or a concert is paid for, not "bought"
      const verb = this.event.type === EventTypeEnum.Event ? 'Płacę' : 'Kup';

      return this.plan!.loan ? verb + ' na kredyt' : verb;
    }

    return this.event.isRejectable ? 'Biorę' : 'OK';
  }

  rejectEvent() {
    this.result.emit(DialogResultEnum.Reject);
  }

  acceptEvent() {
    this.result.emit(DialogResultEnum.Accept);
  }
}
