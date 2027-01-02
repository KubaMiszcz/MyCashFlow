import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';

import { JOBS_LIST } from '../models/job.model';

import { PlnPipePipe } from '../pipes/pln.pipe';
import { GameService } from '../services/game.service';
import { createGame, FakeRandom } from '../testing/game-test-setup';
import { PlayerInfoPageComponent } from './player-info-page.component';

const ARCHITECT = 2;
const JANITOR = 1;
const DIRECTOR = 5;

const catalog = (id: number) => JOBS_LIST.find(job => job.id === id)!.salary;
/** The salary drawn with the highest roll. */
const drawn = Math.floor(catalog(ARCHITECT) * 1.2 / 100) * 100;

describe('starting finances', () => {

  /** A player drawn as an architect with the highest salary roll. */
  const drawArchitect = () => {
    const random = new FakeRandom();
    random.enqueue(0, JOBS_LIST.findIndex(j => j.id === ARCHITECT), 1.2, 30, 0); // name, job, salary factor, age, goal
    return createGame(random);
  };

  const openPage = (game: GameService) => {
    const page = new PlayerInfoPageComponent(game, { navigate: () => Promise.resolve(true) } as unknown as Router);
    page.ngOnInit();
    return page;
  };

  const select = (page: PlayerInfoPageComponent, jobId: number) => page.selectJob({ target: { value: String(jobId) } });

  const finances = (game: GameService) => {
    const player = game.player$.value;
    return {
      salary: player.job.salary,
      cash: player.totalCash,
      incomes: player.incomes.map(i => i.value),
      expenses: player.expenses.map(i => i.value),
      totalIncomes: game.totalIncomes$.value,
      totalExpenses: game.totalExpenses$.value,
    };
  };

  const financesFor = (salary: number) => ({
    salary,
    cash: salary,
    incomes: [salary],
    expenses: [-salary / 2],
    totalIncomes: salary,
    totalExpenses: -salary / 2,
  });

  it('should recalculate cash, income and living costs with the catalog salary of a chosen job', () => {
    const { game } = drawArchitect();

    select(openPage(game), DIRECTOR);

    expect(finances(game)).toEqual(financesFor(catalog(DIRECTOR)));
  });

  it('should restore the drawn salary after several job changes, without drawing again', () => {
    const { game, random } = drawArchitect();
    const page = openPage(game);
    const roll = vi.spyOn(random, 'random');

    select(page, DIRECTOR);
    select(page, JANITOR);
    expect(finances(game)).toEqual(financesFor(catalog(JANITOR)));

    select(page, ARCHITECT);
    expect(finances(game)).toEqual(financesFor(drawn));

    select(page, DIRECTOR);
    select(page, ARCHITECT);
    expect(finances(game)).toEqual(financesFor(drawn));
    expect(roll).not.toHaveBeenCalled();
  });

  it('should keep the rest of the character when the job changes', () => {
    const { game } = drawArchitect();
    const page = openPage(game);
    page.player.name = 'Ola';
    page.player.age.year = 33;
    page.player.goal!.name = 'Rower';

    select(page, DIRECTOR);

    const player = game.player$.value;
    expect(player.name).toBe('Ola');
    expect(player.age).toEqual({ year: 33, month: 0, day: 1 });
    expect(player.goal!.name).toBe('Rower');
    expect(page.isEditionDisabled()).toBe(false);
  });

  it('should not change job or finances once the game has started', () => {
    const { game } = drawArchitect();
    const page = openPage(game);
    game.startNewTurn();
    const before = finances(game);

    select(page, DIRECTOR);

    expect(game.player$.value.job.name).toBe('Architekt');
    expect(finances(game)).toEqual(before);
  });

  it('should keep showing a dream from before the catalog changed', () => {
    const { game } = createGame(new FakeRandom(), {
      imports: [FormsModule],
      declarations: [PlayerInfoPageComponent, PlnPipePipe],
      providers: [{ provide: Router, useValue: {} }],
    });
    game.player$.value.goal = { id: 1, name: 'kanapka z hajsem', description: '', price: 1000000 };
    const fixture = TestBed.createComponent(PlayerInfoPageComponent);
    fixture.detectChanges();

    const list = fixture.nativeElement.querySelector('.goal-select') as HTMLSelectElement;

    expect(list.selectedOptions[0].textContent?.trim()).toBe('kanapka z hajsem');
    expect(game.player$.value.goal.price).toBe(1000000);
  });

  it('should name the name and age fields for screen readers', () => {
    const { game } = createGame(new FakeRandom(), {
      imports: [FormsModule],
      declarations: [PlayerInfoPageComponent, PlnPipePipe],
      providers: [{ provide: Router, useValue: {} }],
    });
    const fixture = TestBed.createComponent(PlayerInfoPageComponent);
    fixture.detectChanges();

    const labels = ['input[type="text"]', 'input[type="number"]']
      .map(field => (fixture.nativeElement as HTMLElement).querySelector(field)!.getAttribute('aria-label'));

    expect(game.player$.value.name).toBeTruthy();
    expect(labels).toEqual(['Imię', 'Wiek']);
  });

  it('should show the salary, not the goal price, in the salary field', () => {
    const { game } = createGame(new FakeRandom(), {
      imports: [FormsModule],
      declarations: [PlayerInfoPageComponent, PlnPipePipe],
      providers: [{ provide: Router, useValue: {} }],
    });
    const fixture = TestBed.createComponent(PlayerInfoPageComponent);
    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector('span.input-group-label-value') as HTMLElement;

    expect(field.textContent?.trim()).toBe(game.player$.value.job.salary + ' PLN');
  });
});
