import { IGameGoal } from './goal.model';
import { IPlayer, createEmptyPlayer } from './player.model';
export interface ITopScore {
  placeNumber?: number;
  player: IPlayer;
  goal?: IGameGoal;
  totalCash: number;
  date: string;
}

// Made up entries, until there is a real ranking.
const sampleScore = (place: number, totalCash: number): ITopScore => ({
  player: { ...createEmptyPlayer(), name: 'Przykładowy gracz ' + place },
  totalCash,
  date: new Date().toLocaleString(),
});

export const TOP100: ITopScore[] = [1000, 11000, 1200, 1400, 2100].map((cash, i) => sampleScore(i + 1, cash));
