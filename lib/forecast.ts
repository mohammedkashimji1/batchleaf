import type { Kitchen } from './model.ts';

type RecordDay = { date: string; status: string; items: { recipeId: string; sold: number }[] };
const dayNumber = (date: string) => Date.parse(date + 'T00:00:00Z') / 86400000;

// Local least-squares fit with a regularized trend and a weekday residual.
// Never train on the selected date, future records, or missing recipe rows.
export function demand(days: RecordDay[], recipeId: string, date: string, target: number) {
  const end = dayNumber(date);
  const rows = days.flatMap(d => {
    const age = end - dayNumber(d.date);
    if (d.status !== 'closed' || age < 1 || age > 84) return [];
    const item = d.items.find(r => r.recipeId === recipeId);
    return item ? [{ x: -age, y: item.sold }] : [];
  });
  const n = rows.length;
  if (n < 5) return { units: target, n, model: false };
  const mx = rows.reduce((v,r) => v + r.x, 0) / n;
  const my = rows.reduce((v,r) => v + r.y, 0) / n;
  const slope = rows.reduce((v,r) => v + (r.x-mx)*(r.y-my), 0)
    / (28 + rows.reduce((v,r) => v + (r.x-mx)**2, 0));
  const peers = rows.filter(r => r.x % 7 === 0);
  const adjustment = peers.reduce((v,r) => v + r.y - my - slope*(r.x-mx), 0) / (peers.length + 2);
  const estimate = my + slope*Math.min(28, -mx) + adjustment;
  return { units: Math.round(Math.min(10000, Math.max(0, estimate))), n, model: true };
}

export function menuForecast(state: Kitchen, date: string) {
  return state.recipes.map(r => ({ id: r.id, name: r.name, target: r.target,
    ...demand(state.days, r.id, date, r.target) }));
}
