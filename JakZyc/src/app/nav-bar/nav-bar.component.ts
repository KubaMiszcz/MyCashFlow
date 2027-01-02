import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { Age } from '../models/age.model';
import { MONTHS_LIST } from '../models/constants/monthsList';
import { GameService } from '../services/game.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.scss']
})
export class NavBarComponent implements OnInit, OnDestroy {
  currentDate = new Age();
  playerName = '';
  monthsList = MONTHS_LIST;
  private gameService = inject(GameService);
  private subscription?: Subscription;

  ngOnInit(): void {
    this.subscription = this.gameService.player$.subscribe(p => {
      this.playerName = p.name;
      this.currentDate = { ...p.age, year: p.birthYear + p.age.year };
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
