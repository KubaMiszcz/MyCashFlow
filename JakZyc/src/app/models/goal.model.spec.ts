import { GAME_GOALS_LIST } from './goal.model';

describe('dream catalog', () => {

  it('should offer dreams between 25 000 and 200 000', () => {
    const prices = GAME_GOALS_LIST.map(goal => goal.price);

    expect(Math.min(...prices)).toBe(25000);
    expect(Math.max(...prices)).toBe(200000);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(prices).toEqual(expect.arrayContaining([50000, 100000]));
  });

  it('should not reuse the ids of the former catalog, which saved games still carry', () => {
    const ids = GAME_GOALS_LIST.map(goal => goal.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(Math.min(...ids)).toBeGreaterThan(100);
  });
});
