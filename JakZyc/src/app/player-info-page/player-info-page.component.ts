import { GameService } from './../services/game.service';
import { GameGoal, GAME_GOALS_LIST, IGameGoal } from './../models/goal.model';
import { IPlayer } from './../models/player.model';
import { IJob } from './../models/job.model';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-player-info-page',
  templateUrl: './player-info-page.component.html',
  styleUrls: ['./player-info-page.component.scss']
})
export class PlayerInfoPageComponent implements OnInit {
  player: IPlayer;

  get jobList(): IJob[] {
    return this.gameService.jobOffers;
  }

  goalList = GAME_GOALS_LIST;

  constructor(
    private gameService: GameService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.gameService.player$.subscribe(p => {
      this.player = p
      this.player.goal = this.player.goal ?? new GameGoal();
    });

  }

  selectJob(event: any) {
    this.gameService.chooseStartingJob(Number(event.target.value));
  }

  selectGoal(event: any) {
    const goal = this.goalList.find(g => g.id === Number(event.target.value));
    this.player.goal = goal ? { ...goal } : new GameGoal();
  }

  onNewGame() {
    if (window.confirm('Rozpocząć nową grę? Obecna partia i jej zapis zostaną utracone.')) {
      this.gameService.startNewGame();
    }
  }

  onSavePlayerInfo() {
    this.gameService.updatePlayerInfo(this.player);
    this.router.navigate(['/game']);
  }

  isEditionDisabled(): boolean {
    return !this.gameService.isPlayerNewlyCreated();
  }

}
