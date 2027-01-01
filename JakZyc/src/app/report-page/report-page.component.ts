import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { map } from 'rxjs/operators';

import { GameService } from '../services/game.service';
import { buildReport } from './financial-report';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-report-page',
  templateUrl: './report-page.component.html',
})
export class ReportPageComponent {
  private gameService = inject(GameService);
  report$ = this.gameService.player$.pipe(map(player =>
    buildReport(player, this.gameService.settings.credit, this.gameService.settings.saleShare)));
}
