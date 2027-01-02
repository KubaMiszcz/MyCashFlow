import { DialogResultEnum } from './../models/constants/dialog-result.enum';
import { IEvent } from './../models/event.model';
import { GameService } from './../services/game.service';
import { AfterViewInit, Component, HostListener, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { shortcutOf } from '../keyboard/shortcuts';
import { Subscription } from 'rxjs';
import { EVENT_TYPES_LIST, IEventType } from './../models/event-type.model';
import { ICardPlan } from '../finance/card-payment';
import { ILoanQuote } from '../finance/loan';
import { emergencyLoanThisTurn } from '../finance/summary';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { EventCardComponent } from '../event-card/event-card.component';
import { ICardLoanOffer } from '../services/game.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-next-turn-modal',
  templateUrl: './next-turn-modal.component.html',
  styleUrls: ['./next-turn-modal.component.scss']
})
export class NextTurnModalComponent implements OnInit, AfterViewInit, OnDestroy {
  currentEvent: IEvent;
  eventTypes: ReadonlyArray<IEventType> = [];

  activeTypeName = '';

  eventPickingFinished = false;
  /** How the card would be paid for, fixed when it is shown. */
  plan: ICardPlan | null = null;
  quote: ILoanQuote | null = null;
  cash = 0;
  /** A cash loan that would make the offer affordable. */
  cardLoan: ICardLoanOffer | null = null;
  emergencyLoan = 0;
  /** What is still missing after the payday when the bank lends no more; something has to be sold. */
  shortfall = 0;


  @ViewChild('infoCardModal') infoCardModal: any;
  @ViewChild(EventCardComponent) card?: EventCardComponent;
  private modalRef?: NgbModalRef;
  private animation?: ReturnType<typeof setInterval>;
  private reopening?: ReturnType<typeof setTimeout>;
  private subscriptions = new Subscription();

  private minHitCount = 1;
  private hitInterval = 150;

  constructor(
    private gameService: GameService,
    private modalService: NgbModal,

  ) {
    this.eventTypes = EVENT_TYPES_LIST;
  }

  ngOnInit(): void {
    this.subscriptions.add(this.gameService.currentEvent$.subscribe(e => this.currentEvent = e));
    this.subscriptions.add(this.gameService.showNextTurnModalE$.subscribe(show => {
      if (show) {
        this.showModal();
      } else {
        this.closeModal();
      }
    }));
  }

  /** A resumed game may have a card still waiting for a decision. */
  ngAfterViewInit(): void {
    if (this.gameService.turnPending$.value) {
      // opened after the current change detection pass, which must not see the state change
      this.reopening = setTimeout(() => this.showModal());
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.reopening!);
    this.stopAnimation();
    this.subscriptions.unsubscribe();
  }

  closeModal(): void {
    this.stopAnimation();
    this.modalRef?.close();
    this.modalRef = undefined;
  }

  /** The card cannot be dismissed: it closes only after an explicit decision. */
  showModal() {
    this.stopAnimation();
    this.eventPickingFinished = false;
    this.describePayment();
    this.modalRef = this.modalService.open(this.infoCardModal, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg',
      backdrop: 'static',
      keyboard: false,
    });

    let idx = 0;
    let cnt = 0;
    this.animation = setInterval(() => {
      this.activeTypeName = this.eventTypes[idx].name;
      if (cnt > this.minHitCount && this.eventTypes[idx].type === this.currentEvent.type) {
        this.stopAnimation();
        this.eventPickingFinished = true;
      }

      idx = (idx + 1) % this.eventTypes.length;
      cnt++;
    }, this.hitInterval);
  }

  get title(): string {
    const name = this.gameService.players.length > 1 ? this.gameService.player$.value.name : '';

    return name ? 'Nowy tydzień — ' + name : 'Nowy tydzień';
  }

  /**
   * Enter does what the main button does: OK, buy or sell. It never takes a voluntary loan: an offer
   * that would be paid on credit needs a click. Escape turns down what may be turned down.
   */
  @HostListener('document:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    const shortcut = shortcutOf(event);
    if (!this.modalRef || !shortcut || shortcut === 'next' || !this.eventPickingFinished) {
      return;
    }

    const rejectable = !!this.currentEvent.isRejectable;
    if (shortcut === 'confirm' && !(rejectable && this.plan?.loan)) {
      event.preventDefault();
      this.onDialogClose(DialogResultEnum.Accept);
    } else if (shortcut === 'cancel' && rejectable) {
      event.preventDefault();
      // a loan form that is open is closed first; the offer stays
      if (this.card?.borrowing) {
        this.card.cancelLoan();
      } else {
        this.onDialogClose(DialogResultEnum.Reject);
      }
    }
  }

  onDialogClose(value: DialogResultEnum) {
    if (this.eventPickingFinished && this.gameService.finishTurn(value)) {
      this.closeModal();
    }
  }

  get saleShare() {
    return this.gameService.settings.saleShare;
  }

  readonly quoteCardLoan = (amount: number) => this.gameService.quoteCardLoan(amount);

  /** The money arrives; the same card waits for its decision. */
  onBorrow(amount: number) {
    if (this.eventPickingFinished && this.gameService.borrowForCard(amount)) {
      this.describePayment();
    }
  }

  private describePayment(): void {
    const player = this.gameService.player$.value;
    this.plan = this.gameService.cardPlan();
    this.quote = this.plan.loan ? this.gameService.quotePurchaseLoan(this.plan.loan) : null;
    this.cash = player.totalCash;
    this.cardLoan = this.gameService.cardLoan();
    this.emergencyLoan = emergencyLoanThisTurn(player);
    this.shortfall = player.insolvent ? -player.totalCash : 0;
  }

  private stopAnimation(): void {
    if (this.animation !== undefined) {
      clearInterval(this.animation);
      this.animation = undefined;
    }
  }
}
