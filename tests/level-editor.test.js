import test from 'node:test';
import assert from 'node:assert/strict';

import { LevelEditor } from '../src/modes/LevelEditor.js';

function encodeLevel(level) {
  return btoa(JSON.stringify(level));
}

test('level editor imports a supported rectangular puzzle and normalizes tile IDs', () => {
  const editor = new LevelEditor();
  const imported = {
    rows: 4,
    cols: 4,
    grid: [
      [{ type: 'arrow', direction: 'up' }, null, null, null],
      [null, { type: 'obstacle' }, null, null],
      [null, null, { type: 'arrow', direction: 'left' }, null],
      [null, null, null, null]
    ]
  };

  assert.equal(editor.importCode(encodeLevel(imported)), true);
  assert.equal(editor.rows, 4);
  assert.equal(editor.cols, 4);
  assert.deepEqual(editor.grid[0][0], {
    id: 'custom_0_0',
    type: 'arrow',
    direction: 'up'
  });
  assert.deepEqual(editor.grid[1][1], {
    id: 'custom_1_1',
    type: 'obstacle',
    direction: null
  });
});

test('level editor rejects malformed, oversized, and non-rectangular imports', () => {
  const editor = new LevelEditor();

  assert.equal(editor.importCode('not-a-level'), false);
  assert.equal(editor.lastImportError, 'That level code is not valid.');

  assert.equal(editor.importCode(encodeLevel({
    rows: 8,
    cols: 8,
    grid: Array.from({ length: 8 }, () => Array(8).fill(null))
  })), false);
  assert.match(editor.lastImportError, /between 4×4 and 7×7/);

  assert.equal(editor.importCode(encodeLevel({
    rows: 4,
    cols: 4,
    grid: [[{ type: 'arrow', direction: 'diagonal' }]]
  })), false);
  assert.equal(editor.lastImportError, 'The level grid or one of its tiles is invalid.');
});
