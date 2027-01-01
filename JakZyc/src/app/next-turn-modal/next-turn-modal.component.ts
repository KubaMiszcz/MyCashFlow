import { DialogResultEnum } from './../models/constants/dialog-result.enum';
import { IEvent } from './../models/event.model';
import { GameService } from './../services/game.service';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { EVENT_TYPES_LIST, IEventType } from './../models/event-type.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-next-turn-modal',
  templateUrl: './next-turn-modal.component.html',
  styleUrls: ['./next-turn-modal.component.scss']
})
export class NextTurnModalComponent implements OnInit, OnDestroy {
  currentEvent: IEvent;
  eventTypes: ReadonlyArray<IEventType> = [];

  activeTypeName = '';

  eventPickingFinished = false;


  @ViewChild('infoCardModal') infoCardModal: any;
  private modalRef?: NgbModalRef;
  private animation?: ReturnType<typeof setInterval>;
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

  ngOnDestroy(): void {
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

  onDialogClose(value: DialogResultEnum) {
    if (this.eventPickingFinished && this.gameService.finishTurn(value)) {
      this.closeModal();
    }
  }

  private stopAnimation(): void {
    if (this.animation !== undefined) {
      clearInterval(this.animation);
      this.animation = undefined;
    }
  }
}
