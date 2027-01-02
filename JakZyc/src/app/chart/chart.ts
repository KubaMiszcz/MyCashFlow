/* Geometry of the small charts of the report. Pure numbers, drawn by the chart component. */

export interface IChartPoint {
  /** Week or month of play. */
  x: number;
  y: number;
}

export const CHART = { width: 360, height: 170, left: 52, right: 8, top: 8, bottom: 20 };

/** A round step that splits the range into about three parts. */
function stepFor(range: number): number {
  const rough = range / 3;
  const power = Math.pow(10, Math.floor(Math.log10(rough)));

  return power * [1, 2, 5, 10].find(m => m * power >= rough)!;
}

/** Ticks from a round number below the lowest value to one above the highest; zero is always in. */
export function ticksFor(values: number[]): number[] {
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const step = stepFor(high - low || 100);
  const ticks: number[] = [];
  for (let tick = Math.floor(low / step); tick <= Math.ceil((high || (low ? 0 : 1)) / step); tick++) {
    ticks.push(tick * step || 0);
  }

  return ticks;
}

export const tickLabel = (value: number) =>
  Math.abs(value) >= 10000 ? `${Math.round(value / 100) / 10} tys.` : String(value);

export interface ILayout {
  ticks: { value: number, label: string, y: number }[];
  zero: number;
  points: { px: number, py: number, point: IChartPoint }[];
  /** The path of a line chart. */
  line: string;
  /** One path per bar: square on the zero line, rounded at the data end. */
  bars: { path: string, negative: boolean }[];
}

export function layout(data: IChartPoint[], kind: 'line' | 'bar'): ILayout {
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.height - CHART.top - CHART.bottom;
  const values = ticksFor(data.map(p => p.y));
  const low = values[0];
  const high = values[values.length - 1];
  const yOf = (value: number) => CHART.top + plotHeight * (high - value) / (high - low);
  const ticks = values.map(value => ({ value, label: tickLabel(value), y: yOf(value) }));
  const zero = yOf(0);

  const first = data[0]?.x ?? 0;
  const span = (data[data.length - 1]?.x ?? 0) - first;
  const band = plotWidth / Math.max(1, data.length);
  const xOf = (point: IChartPoint, index: number) => kind === 'bar'
    ? CHART.left + band * (index + 0.5)
    : CHART.left + (span ? plotWidth * (point.x - first) / span : plotWidth / 2);
  const points = data.map((point, i) => ({ px: xOf(point, i), py: yOf(point.y), point }));

  const line = kind === 'line' ? points.map((p, i) => `${i ? 'L' : 'M'}${p.px.toFixed(1)} ${p.py.toFixed(1)}`).join('') : '';
  const width = Math.max(1, Math.min(24, band - 2));
  const bars = kind !== 'bar' ? [] : points.map(({ px, py, point }) => {
    const negative = point.y < 0;
    const radius = Math.min(4, width / 2, Math.abs(zero - py));
    const end = negative ? py - radius : py + radius;
    const left = px - width / 2;
    const path = `M${left} ${zero}V${end}Q${left} ${py} ${left + radius} ${py}H${left + width - radius}`
      + `Q${left + width} ${py} ${left + width} ${end}V${zero}Z`;

    return { path, negative };
  });

  return { ticks, zero, points, line, bars };
}
