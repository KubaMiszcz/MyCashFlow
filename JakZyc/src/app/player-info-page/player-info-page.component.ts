import { GameService } from './../services/game.service';
import { GameGoal, GAME_GOALS_LIST } from './../models/goal.model';
import { IPlayer } from './../models/player.model';
import { IJob } from './../models/job.model';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-player-info-page',
  templateUrl: './player-info-page.component.html',
  styleUrls: ['./player-info-page.component.scss']
})
export class PlayerInfoPageComponent implements OnInit, OnDestroy {
  player: IPlayer;
  private subscription?: Subscription;

  get jobList(): IJob[] {
    return this.gameService.jobOffers;
  }

  goalList = GAME_GOALS_LIST;

  /** A dream saved before the catalog changed is still the player's, so the list has to show it. */
  get hasFormerGoal(): boolean {
    const id = this.player.goal?.id;

    return !!id && !this.goalList.some(goal => goal.id === id);
  }

  /** The screen offers a table of up to eight; the engine has no such limit. */
  readonly playerCounts = [1, 2, 3, 4, 5, 6, 7, 8];
  newPlayerCount = 1;
  readonly turnLengthNames: Record<number, string> = {
    4: 'miesiąc (4 tyg.)', 12: 'kwartał (12 tyg.)', 48: 'rok (48 tyg.)',
  };
  newTurnLength: number;

  constructor(
    private gameService: GameService,
    private router: Router,
  ) { }

  get turnLengths(): number[] {
    return this.gameService.settings.turnLengths;
  }

  get players(): IPlayer[] {
    return this.gameService.players;
  }

  get currentSeat(): number {
    return this.gameService.currentSeat;
  }

  ngOnInit(): void {
    this.newPlayerCount = Math.min(this.players.length, this.playerCounts.length);
    this.newTurnLength = this.players.length > 1 && this.turnLengths.includes(this.gameService.turnLength)
      ? this.gameService.turnLength
      : this.gameService.settings.defaultTurnLength;
    this.subscription = this.gameService.player$.subscribe(p => {
      this.player = p
      this.player.goal = this.player.goal ?? new GameGoal();
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  selectJob(event: any) {
    this.gameService.chooseStartingJob(Number(event.target.value));
  }

  selectGoal(event: any) {
    const goal = this.goalList.find(g => g.id === Number(event.target.value));
    this.player.goal = goal ? { ...goal } : new GameGoal();
    this.gameService.updatePlayerInfo(this.player);
  }

  selectPlayerCount(event: any) {
    this.newPlayerCount = Number(event.target.value);
  }

  selectTurnLength(event: any) {
    this.newTurnLength = Number(event.target.value);
  }

  selectPlayer(index: number) {
    this.gameService.selectSeat(index);
  }

  onNewGame() {
    if (window.confirm('Rozpocząć nową grę? Obecna partia i jej zapis zostaną utracone.')) {
      this.gameService.startNewGame(this.newPlayerCount, this.newTurnLength);
    }
  }

  onSavePlayerInfo() {
    this.gameService.updatePlayerInfo(this.player);
    this.gameService.selectSeat(0); // before the first turn the first player begins; later this does nothing
    this.router.navigate(['/game']);
  }

  isEditionDisabled(): boolean {
    return !this.gameService.isPlayerNewlyCreated();
  }

}
