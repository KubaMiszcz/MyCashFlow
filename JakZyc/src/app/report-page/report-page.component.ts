import { Component } from '@angular/core';
import { map } from 'rxjs/operators';

import { GameService } from '../services/game.service';
import { buildReport } from './financial-report';

@Component({
  selector: 'app-report-page',
  templateUrl: './report-page.component.html',
})
export class ReportPageComponent {
  report$ = this.gameService.player$.pipe(map(buildReport));

  constructor(private gameService: GameService) { }
}
