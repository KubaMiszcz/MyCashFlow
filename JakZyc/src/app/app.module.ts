import { NgModule, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BoardSummaryComponent } from './board-summary/board-summary.component';
import { BankPageComponent } from './bank-page/bank-page.component';
import { CashTableComponent } from './cash-table/cash-table.component';
import { ChartComponent } from './chart/chart.component';
import { EventCardComponent } from './event-card/event-card.component';
import { FooterComponent } from './footer/footer.component';
import { GameBoardComponent } from './game-board/game-board.component';
import { GameOverlayComponent } from './game-overlay/game-overlay.component';
import { HelpPageComponent } from './help-page/help-page.component';
import { InfoCardModalComponent } from './info-card-modal/info-card-modal.component';
import { NavBarComponent } from './nav-bar/nav-bar.component';
import { NextWeekComponent } from './next-week/next-week.component';
import { NextTurnModalComponent } from './next-turn-modal/next-turn-modal.component';
import { PlnPipePipe } from './pipes/pln.pipe';
import { PlayerCardComponent } from './player-card/player-card.component';
import { PlayerInfoPageComponent } from './player-info-page/player-info-page.component';
import { ReportPageComponent } from './report-page/report-page.component';
import { SaleNoticeModalComponent } from './sale-notice-modal/sale-notice-modal.component';

@NgModule({
  declarations: [
    AppComponent,
    BankPageComponent,
    BoardSummaryComponent,
    CashTableComponent,
    ChartComponent,
    EventCardComponent,
    FooterComponent,
    GameBoardComponent,
    GameOverlayComponent,
    HelpPageComponent,
    InfoCardModalComponent,
    NavBarComponent,
    NextTurnModalComponent,
    NextWeekComponent,
    PlayerCardComponent,
    PlayerInfoPageComponent,
    PlnPipePipe,
    ReportPageComponent,
    SaleNoticeModalComponent,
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
