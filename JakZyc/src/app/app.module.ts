import { NgModule, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CashTableComponent } from './cash-table/cash-table.component';
import { EventCardComponent } from './event-card/event-card.component';
import { FooterComponent } from './footer/footer.component';
import { GameBoardComponent } from './game-board/game-board.component';
import { HelpPageComponent } from './help-page/help-page.component';
import { InfoCardModalComponent } from './info-card-modal/info-card-modal.component';
import { NavBarComponent } from './nav-bar/nav-bar.component';
import { NextTurnModalComponent } from './next-turn-modal/next-turn-modal.component';
import { PlnPipePipe } from './pipes/pln.pipe';
import { PlayerCardComponent } from './player-card/player-card.component';
import { PlayerInfoPageComponent } from './player-info-page/player-info-page.component';
import { ReportPageComponent } from './report-page/report-page.component';
import { Top100ScoreBoardComponent } from './top100-score-board/top100-score-board.component';

@NgModule({
  declarations: [
    AppComponent,
    CashTableComponent,
    EventCardComponent,
    FooterComponent,
    GameBoardComponent,
    HelpPageComponent,
    InfoCardModalComponent,
    NavBarComponent,
    NextTurnModalComponent,
    PlayerCardComponent,
    PlayerInfoPageComponent,
    PlnPipePipe,
    ReportPageComponent,
    Top100ScoreBoardComponent,
  ],
  imports: [
    AppRoutingModule,
    BrowserModule,
    FormsModule,
    NgbModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection(),
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
