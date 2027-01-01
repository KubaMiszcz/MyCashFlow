import { IIncome } from './../models/income.model';
import { IPlayer } from './../models/player.model';
import { IEvent, Event, ALL_EVENTS_LIST } from '../models/event.model';
import { Component, OnInit, ViewChild } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { GameService } from '../services/game.service';
import { GameSettingsService } from '../services/game-settings.service';
import { IncomeTypeEnum } from '../models/constants/income-type.enum';

@Component({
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


  private player: IPlayer;
  private modalRef: NgbModalRef;


  constructor(
    private gameService: GameService,
    private modalService: NgbModal,
    private gameSettingsService: GameSettingsService,

  ) { }

  ngOnInit(): void {
    this.gameService.showInfoCardE$.subscribe(income => {
      this.eventInfo = ALL_EVENTS_LIST.find(e => e.id === income.relatedEventId)!;
      this.hasEventLoan = income?.type === IncomeTypeEnum.Loan;
      if (this.hasEventLoan) {
        this.isLoanPayable = this.getIsLoanPayable(income);
        this.payLoanButtonLabel = this.getPayLoanButtonLabel(income);
      }
      this.showModal();
    })

    this.gameService.player$.subscribe(p => this.player = p);
  }

  showModal() {
    this.modalRef = this.modalService.open(this.infoCardModal, { ariaLabelledBy: 'modal-basic-title' });
  }

  onPayLoan() {
    this.gameService.payLoanForEvent(this.eventInfo);
    this.modalRef.close();
  }

  closeModal(value: any) {
    this.modalRef.close();
  }



  private getIsLoanPayable(income: IIncome): boolean {
    let loanValue = Math.abs(income?.value! * income.duration!);
    let availableCash = this.player.totalCash * (1 - this.gameSettingsService.personalExpensesRate);
    return availableCash > loanValue;
  }

  private getPayLoanButtonLabel(income: IIncome): string {
    return this.getIsLoanPayable(income) ?
      'Spłac pozostale ' + Math.round(income?.value! * income?.duration!) + 'PLN kredytu'
      : 'Za malo kasy zeby splacic kredyt';
  }

}
