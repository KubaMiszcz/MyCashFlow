import { CHART, layout, tickLabel, ticksFor } from './chart';

describe('chart geometry', () => {
  it('should use round ticks that cover the values and zero', () => {
    expect(ticksFor([1200, 4700])).toEqual([0, 2000, 4000, 6000]);
    expect(ticksFor([-300, 900])).toEqual([-500, 0, 500, 1000]);
    expect(ticksFor([-800])).toContain(0);
    expect(ticksFor([0]).length).toBeGreaterThan(1);
    expect(tickLabel(15000)).toBe('15 tys.');
  });

  it('should keep every mark inside the chart, one point or thousands', () => {
    for (const count of [1, 2, 2000]) {
      const data = Array.from({ length: count }, (_, i) => ({ x: i + 1, y: (i % 7) * 1000 - 2000 }));
      for (const kind of ['line', 'bar'] as const) {
        const view = layout(data, kind);
        expect(view.points.length).toBe(count);
        view.points.forEach(p => {
          expect(p.px).toBeGreaterThanOrEqual(CHART.left);
          expect(p.px).toBeLessThanOrEqual(CHART.width - CHART.right);
          expect(p.py).toBeGreaterThanOrEqual(CHART.top);
          expect(p.py).toBeLessThanOrEqual(CHART.height - CHART.bottom);
        });
        expect(JSON.stringify(view)).not.toContain('NaN');
      }
    }
  });
});
