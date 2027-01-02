import { deepFreeze } from './deep-freeze';
export interface IGameGoal {
  id: number;
  name: string;
  description: string;
  price: number;
}

export class GameGoal implements IGameGoal {
  id = 0;
  name = '';
  description = '';
  price = 0;
}

/*
 * Estimated costs at the start of 2027, for the game (see ECONOMY.md).
 * Ids start at 101: ids 1-3 were the dreams of the catalog used before 0.2.6 and stay in saved games.
 */
export const GAME_GOALS_LIST: ReadonlyArray<Readonly<IGameGoal>> = deepFreeze<IGameGoal[]>([
  {
    id: 101,
    name: 'Wyprawa do Japonii',
    description: 'Dwa tygodnie dla dwóch osób: samoloty, noclegi, pociągi i jedzenie na mieście.',
    price: 25000,
  },
  {
    id: 102,
    name: 'Własne studio muzyczne',
    description: 'Wyciszony pokój, komputer, mikrofony, monitory i instrumenty. Można nagrać płytę.',
    price: 50000,
  },
  {
    id: 103,
    name: 'Podróż dookoła świata',
    description: 'Pół roku w drodze przez kilka kontynentów, bez pośpiechu.',
    price: 100000,
  },
  {
    id: 104,
    name: 'Wymarzony samochód',
    description: 'Nowy, taki jak z plakatu, kupiony za swoje.',
    price: 120000,
  },
  {
    id: 105,
    name: 'Kawiarnia z grami planszowymi',
    description: 'Własne miejsce: remont lokalu, wyposażenie, setki gier i zapas na start.',
    price: 200000,
  },
]);
