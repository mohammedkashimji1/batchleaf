import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyKitchen } from '../lib/engine.ts';
import { backupText, parseBackup } from '../lib/export.ts';

test('Batchleaf writes its own backup label and reads both version 1 formats', () => {
  const state = emptyKitchen();
  const saved = JSON.parse(backupText(state));
  assert.equal(saved.format, 'batchleaf-backup');
  for (const format of ['shelfday-backup', 'batchleaf-backup']) {
    assert.deepEqual(parseBackup(JSON.stringify({ ...saved, format })), state);
  }
  assert.throws(() => parseBackup(JSON.stringify({ ...saved, format: 'unknown' })));
  assert.throws(() => parseBackup(JSON.stringify({ ...saved, version: 2 })));
});
