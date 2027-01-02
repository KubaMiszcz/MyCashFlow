import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';

import { CHART, IChartPoint, ILayout, layout } from './chart';

/** A line or bar chart of amounts of money over the weeks or months of play. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss'],
})
export class ChartComponent implements OnChanges {
  @Input() title = '';
  @Input() data: IChartPoint[] = [];
  @Input() kind: 'line' | 'bar' = 'line';
  /** What the x values count, e.g. "Tydzień". */
  @Input() xName = 'Tydzień';

  readonly size = CHART;
  view: ILayout = layout([], 'line');
  /** The point being read; the latest one unless the pointer or the keys picked another. */
  selected = 0;

  ngOnChanges(): void {
    this.view = layout(this.data, this.kind);
    this.selected = this.data.length - 1;
  }

  /** The nearest point along the x axis: nobody has to hit a thin line. */
  onPointer(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    if (!box.width || !this.view.points.length) {
      return;
    }

    const x = (event.clientX - box.left) * CHART.width / box.width;
    const distances = this.view.points.map(p => Math.abs(p.px - x));
    this.selected = distances.indexOf(Math.min(...distances));
  }

  move(by: number, event: Event): void {
    event.preventDefault();
    this.selected = Math.min(this.data.length - 1, Math.max(0, this.selected + by));
  }
}
