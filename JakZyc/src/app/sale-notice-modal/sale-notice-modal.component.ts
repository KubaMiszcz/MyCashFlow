import { ChangeDetectionStrategy, Component, inject, TemplateRef, ViewChild } from '@angular/core';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';

export interface ISoldThing {
  name: string;
  price: number;
}

/** The two things the board has to say about selling: nothing is ticked, or what has just been sold. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sale-notice-modal',
  templateUrl: './sale-notice-modal.component.html',
})
export class SaleNoticeModalComponent {
  private modalService = inject(NgbModal);

  @ViewChild('nothingSelected') nothingSelected!: TemplateRef<unknown>;
  @ViewChild('summary') summary!: TemplateRef<unknown>;

  sold: ISoldThing[] = [];
  /** True while one of the two dialogs is shown. */
  isOpen = false;

  get total(): number {
    return this.sold.reduce((sum, thing) => sum + thing.price, 0);
  }

  showNothingSelected() {
    this.open(this.nothingSelected, { ariaLabelledBy: 'nothing-selected-title' });
  }

  showSold(sold: ISoldThing[]) {
    this.sold = sold;
    // A sale may end the turn: the list is read before the screen that hands the device over.
    this.open(this.summary, { ariaLabelledBy: 'sold-title', windowClass: 'above-overlay' });
  }

  /** Static: the second click of a double click must not close what the first one has opened. */
  private open(content: TemplateRef<unknown>, options: NgbModalOptions) {
    const closed = () => this.isOpen = false;
    this.isOpen = true;
    this.modalService.open(content, { ...options, backdrop: 'static' }).result.then(closed, closed);
  }
}
