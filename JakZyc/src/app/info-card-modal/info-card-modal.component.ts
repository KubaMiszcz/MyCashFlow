import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

import { prepaymentOptions } from '../finance/loan';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';
import { IEvent, Event } from '../models/event.model';
import { IIncome } from '../models/income.model';
import { GameService } from '../services/game.service';

/** One way of repaying the loan shown, and what it leaves. */
interface IRepayment {
  share: number;
  amount: number;
  /** The instalment afterwards and the capital still owed; both zero when the loan is gone. */
  instalment: number;
  principal: number;
  allowed: boolean;
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-info-card-modal',
  templateUrl: './info-card-modal.component.html',
  styleUrls: ['./info-card-modal.component.scss']
})
export class InfoCardModalComponent implements OnInit {
  eventInfo: IEvent = new Event();
  /** The position that was clicked. */
  item?: IIncome;

  @ViewChild('infoCardModal') infoCardModal: any;

  hasEventLoan = false;
  repayments: IRepayment[] = [];
  cash = 0;
  /** False under an open card and the like: then nothing may be repaid, whatever the account holds. */
  canAct = true;
  /** What selling the item brings, or null when the position is not something that can be sold now. */
  salePrice: number | null = null;
  confirmingSale = false;


  private loanId?: number;
  /** One opening of the card repays at most once: a second click finds nothing to do. */
  private repaid = false;
  private modalRef: NgbModalRef;


  constructor(
    private gameService: GameService,
    private modalService: NgbModal,
  ) { }

  ngOnInit(): void {
    this.gameService.showInfoCardE$.subscribe(income => {
      this.item = income;
      this.eventInfo = this.gameService.describeItem(income);
      this.hasEventLoan = income?.type === IncomeTypeEnum.Loan;
      this.loanId = income?.loanId;
      this.canAct = this.gameService.canAct;
      this.cash = this.gameService.player$.value.totalCash;
      this.repayments = this.hasEventLoan ? this.describeRepayments(income) : [];
      this.repaid = false;
      const owned = this.gameService.player$.value.assets.includes(income) && !income.unsellable;
      this.salePrice = owned && this.gameService.canAct ? this.gameService.getSalePrice(income) : null;
      this.confirmingSale = false;
      this.showModal();
    })
  }

  showModal() {
    this.modalRef = this.modalService.open(this.infoCardModal, { ariaLabelledBy: 'modal-basic-title' });
  }

  /** The click is the decision: the share is repaid at once. */
  repay(option: IRepayment) {
    if (!this.repaid && this.loanId !== undefined && this.gameService.prepay(this.loanId, option.amount)) {
      this.repaid = true;
      this.modalRef.close();
    }
  }

  /** The first click asks, the second sells. */
  onSell() {
    if (!this.confirmingSale) {
      this.confirmingSale = true;

      return;
    }
    this.gameService.sellAsset(this.item!.assetId!);
    this.modalRef.close();
  }

  closeModal() {
    this.modalRef.close();
  }

  private describeRepayments(loan: IIncome): IRepayment[] {
    return prepaymentOptions(loan.principal!).map(option => {
      const next = this.gameService.quotePrepayment(loan.loanId!, option.amount)!;

      return {
        ...option,
        instalment: next.instalment,
        principal: next.principal,
        allowed: this.gameService.canPrepay(loan.loanId!, option.amount),
      };
    });
  }
}
