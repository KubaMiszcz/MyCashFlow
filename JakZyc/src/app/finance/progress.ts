import { IPlayer } from '../models/player.model';
import { dreamFunds, monthlyInstalments } from './balance';

/* How far the player is and what should worry them. Shown by the player's panel and by its short form. */

export interface IWarning {
  level: 'danger' | 'warning';
  text: string;
}

/** How much of the dream's price is already there, in percent. */
export function goalProgress(player: IPlayer): number {
  const price = player.goal?.price ?? 0;

  return price > 0 ? Math.min(100, Math.max(0, Math.floor(100 * dreamFunds(player) / price))) : 0;
}

/** Days of the month are 1, 8, 15 and 22; the next payday is day 1 of the next month. */
export const paydayMessage = (day: number, interval: number) =>
  day === 1 ? 'WYPŁATA!' : 'wypłata za ' + (interval - day + 1) + ' dni';

/** How much of the month has passed since the last payday, in percent. */
export const monthProgress = (day: number, interval: number) => (day - 1) / interval * 100;

/** What the player should know before going on; nothing here blocks a legal move by itself. */
export function warningsOf(player: IPlayer, balanceNegative: boolean): IWarning[] {
  const warnings: IWarning[] = [];

  if (player.status === 'bankrupt') {
    return [{ level: 'danger', text: 'Bankructwo: ta postać nie gra już dalej.' }];
  }
  if (player.insolvent) {
    warnings.push({
      level: 'danger',
      text: `Brakuje ${-player.totalCash} PLN i bank nie pożyczy więcej. Sprzedaj coś (zakładka „Bank”), żeby grać dalej.`,
    });
  } else if (player.totalCash < 0) {
    warnings.push({
      level: 'danger',
      text: 'Konto jest na minusie. Rozliczy to wypłata; jeśli nie wystarczy, bank udzieli kredytu awaryjnego.',
    });
  }
  if (player.unemployedPaydays > 0) {
    warnings.push({ level: 'danger', text: `Bez pracy: wypłat bez pensji przed Tobą: ${player.unemployedPaydays}.` });
  }
  if (monthlyInstalments(player) > player.job.salary) {
    warnings.push({ level: 'warning', text: 'Same raty są większe niż Twoja pensja.' });
  } else if (balanceNegative) {
    warnings.push({ level: 'warning', text: 'Miesięczne wydatki są większe niż dochody.' });
  }

  return warnings;
}
