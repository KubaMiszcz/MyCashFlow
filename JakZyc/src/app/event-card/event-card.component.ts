import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

import { ICardPlan } from '../finance/card-payment';
import { ILoanQuote } from '../finance/loan';
import { ICardLoanOffer } from '../services/game.service';
import { DialogResultEnum } from '../models/constants/dialog-result.enum';
import { EventTypeEnum } from '../models/constants/event-type.enum';
import { Event, IEvent } from '../models/event.model';

/** The browser's event; `Event` is a card here. */
type Event_ = globalThis.Event;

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
  /** Share of the value a quick sale gives. */
  @Input() saleShare = 0.8;
  /** Money on the account before the decision. */
  @Input() cash = 0;
  @Input() disabled = false;
  /** A cash loan that would make the offer affordable, when one can be taken. */
  @Input() cardLoan: ICardLoanOffer | null = null;
  /** Terms of that loan for an amount; null when the amount would not do. */
  @Input() quoteCardLoan: (amount: number) => ILoanQuote | null = () => null;
  @Output() result = new EventEmitter<DialogResultEnum>();
  @Output() borrow = new EventEmitter<number>();

  /** The loan form is open; the amount starts at exactly what is missing. */
  borrowing = false;
  amount = 0;

  openLoan() {
    this.borrowing = true;
    this.amount = this.cardLoan!.minimum;
  }

  cancelLoan() {
    this.borrowing = false;
  }

  setAmount(event: Event_) {
    this.amount = Number((event.target as HTMLInputElement).value);
  }

  takeLoan() {
    if (this.borrowing && this.quoteCardLoan(this.amount)) {
      this.borrowing = false;
      this.borrow.emit(this.amount);
    }
  }

  /** What the big figure on the card stands for. */
  get amountLabel(): string {
    if (this.event.effect === 'buyback') {
      return 'Oferta';
    }
    if (this.event.asset && this.event.type === EventTypeEnum.Event) {
      return 'Dostajesz rzecz o wartości';
    }
    if (this.event.type === EventTypeEnum.Event) {
      return this.event.value < 0 ? 'Koszt' : 'Dostajesz';
    }

    return 'Cena';
  }

  /** What the bank would give for an item somebody offers to buy. */
  get quickSale(): number {
    return Math.round(this.event.assetValue! * this.saleShare);
  }

  get price(): number {
    return this.event.asset && this.event.type === EventTypeEnum.Event
      ? this.event.assetValue!
      : Math.abs(this.event.value);
  }

  get acceptLabel(): string {
    if (this.event.effect === 'buyback') {
      return 'Sprzedaję';
    }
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
