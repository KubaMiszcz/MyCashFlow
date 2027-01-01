import { DialogResultEnum } from './../models/constants/dialog-result.enum';
import { IEvent, Event } from './../models/event.model';
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-event-card',
  templateUrl: './event-card.component.html',
  styleUrls: ['./event-card.component.scss']
})
export class EventCardComponent {
  @Input() event: IEvent = new Event();
  @Input() disabled = false;
  @Output() result = new EventEmitter<DialogResultEnum>();

  rejectEvent() {
    this.result.emit(DialogResultEnum.Reject);
  }

  acceptEvent() {
    this.result.emit(DialogResultEnum.Accept);
  }
}
