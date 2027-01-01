import { IIncome } from './../models/income.model';
import { IEvent, Event } from '../models/event.model';
import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { GameService } from '../services/game.service';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-info-card-modal',
  templateUrl: './info-card-modal.component.html',
  styleUrls: ['./info-card-modal.component.scss']
})
export class InfoCardModalComponent implements OnInit {
  eventInfo: IEvent = new Event();

  @ViewChild('infoCardModal') infoCardModal: any;

  hasEventLoan = false;
  isLoanPayable = false;
  payLoanButtonLabel = '';


  private loanId?: number;
  private modalRef: NgbModalRef;


  constructor(
    private gameService: GameService,
    private modalService: NgbModal,
  ) { }

  ngOnInit(): void {
    this.gameService.showInfoCardE$.subscribe(income => {
      this.eventInfo = this.gameService.describeItem(income);
      this.hasEventLoan = income?.type === IncomeTypeEnum.Loan;
      this.loanId = income?.loanId;
      if (this.hasEventLoan) {
        this.isLoanPayable = this.gameService.canPayOffLoan(income.loanId!);
        this.payLoanButtonLabel = this.getPayLoanButtonLabel(income);
      }
      this.showModal();
    })
  }

  showModal() {
    this.modalRef = this.modalService.open(this.infoCardModal, { ariaLabelledBy: 'modal-basic-title' });
  }

  onPayLoan() {
    if (this.loanId !== undefined) {
      this.gameService.payOffLoan(this.loanId);
    }
    this.modalRef.close();
  }

  closeModal() {
    this.modalRef.close();
  }



  private getPayLoanButtonLabel(income: IIncome): string {
    return this.isLoanPayable ?
      'Spłać pozostałe ' + Math.round(this.gameService.getLoanPayoffAmount(income)) + ' PLN kredytu'
      : 'Za mało kasy, żeby spłacić kredyt';
  }

}
