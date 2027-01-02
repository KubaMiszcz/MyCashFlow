import { HelpPageComponent } from './help-page/help-page.component';
import { ReportPageComponent } from './report-page/report-page.component';
import { PlayerInfoPageComponent } from './player-info-page/player-info-page.component';
import { BankPageComponent } from './bank-page/bank-page.component';
import { GameBoardComponent } from './game-board/game-board.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: 'game', component: GameBoardComponent },
  { path: 'player-info', component: PlayerInfoPageComponent },
  { path: 'bank', component: BankPageComponent },
  { path: 'help', component: HelpPageComponent },
  { path: 'report', component: ReportPageComponent },
  { path: '', redirectTo: '/game', pathMatch: 'full' }, // redirect to `first-component`
  { path: '**', component: GameBoardComponent },  // Wildcard route for a 404 page
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
