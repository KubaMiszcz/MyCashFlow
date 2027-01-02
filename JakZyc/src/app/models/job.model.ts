import { deepFreeze } from './deep-freeze';

export interface IJob {
  id: number;
  name: string;
  /** Monthly pay as it reaches the account, in PLN, at the start of 2027. */
  salary: number;
}

// Estimates for the game, not official 2027 statistics: medians for October 2024 as quoted from GUS by a
// secondary source (not verified at GUS), scaled by the minimum wage (4950 / 4300) and turned into
// take-home pay. See ECONOMY.md before changing them.
export const JOBS_LIST: ReadonlyArray<Readonly<IJob>> = deepFreeze<IJob[]>([
  { id: 1, name: 'Dozorca w sklepie', salary: 4000 },
  { id: 4, name: 'Kasjer w supermarkecie', salary: 4300 },
  { id: 8, name: 'Sprzedawca w sklepie', salary: 4300 },
  { id: 11, name: 'Listonosz', salary: 4100 },
  { id: 7, name: 'Magazynier', salary: 5000 },
  { id: 6, name: 'Kierowca ciężarówki', salary: 6100 },
  { id: 2, name: 'Architekt', salary: 6500 },
  { id: 3, name: 'Nauczyciel matematyki', salary: 7700 },
  { id: 9, name: 'Inżynier budownictwa', salary: 8000 },
  { id: 13, name: 'Pielęgniarka', salary: 8600 },
  { id: 12, name: 'Inżynier automatyk', salary: 9100 },
  { id: 10, name: 'Lekarz', salary: 11400 },
  { id: 5, name: 'Dyrektor firmy', salary: 13100 },
]);
