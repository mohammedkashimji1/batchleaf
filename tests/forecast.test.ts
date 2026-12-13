import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demand } from '../lib/forecast.ts';

function sample(sold: number, day: number, status='closed') {
  return { date: '2026-12-' + String(day).padStart(2, '0'), status, items:[{recipeId:'a',sold}] };
}
const forecast = (days: ReturnType<typeof sample>[]) => demand(days,'a','2026-12-10',7);
test('uses target for missing history and excludes open, current and future days', () => {
  assert.deepEqual(forecast([sample(80,10),sample(80,11),sample(80,1,'open')]),{units:7,n:0,model:false});
});
test('learns zero sales and stable sales without modifying input', () => {
  for (const n of [0,14]) {
    const rows = [1,2,3,4,5].map(d => sample(n,d));
    assert.deepEqual(forecast(rows),{units:n,n:5,model:true});
    assert.equal(demand(rows,'b','2026-12-10',8).units,8);
  }
});
test('responds to increasing demand independently of input order', () => {
  const rows = [1,2,3,4,5,6,7,8,9].map(d => sample(2*d,d));
  assert.ok(forecast(rows).units > 10);
  assert.deepEqual(forecast(rows),forecast(rows.reverse()));
});
