import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

import { Solver } from '../src/engine/Solver.js';
import { Generator } from '../src/engine/Generator.js';
import { CAMPAIGN_LEVELS } from '../src/data/campaignLevels.js';
import { DailyChallengeManager } from '../src/modes/DailyChallenge.js';

function boardSignature(puzzle) {
  return puzzle.grid
    .map((row) =>
      row
        .map((cell) => {
          if (!cell) return '.';
          if (!cell.direction) return '#';
          return `${cell.direction[0]}${cell.isFrozen ? 'f' : ''}${cell.isRotator ? 't' : ''}`;
        })
        .join(',')
    )
    .join('|');
}

test('seeded generator produces stable boards and IDs', () => {
  const options = {
    rows: 5,
    cols: 5,
    difficulty: 'medium',
    includeSpecial: true,
    seed: 'stable-puzzle'
  };

  const first = Generator.generatePuzzle(options);
  const second = Generator.generatePuzzle(options);
  const different = Generator.generatePuzzle({ ...options, seed: 'different-puzzle' });

  assert.deepEqual(second, first);
  assert.notEqual(boardSignature(different), boardSignature(first));
});

test('generator accepts an injected random source', () => {
  const first = Generator.generatePuzzle({
    rows: 5,
    cols: 5,
    difficulty: 'medium',
    includeSpecial: true,
    rng: Generator.createSeededRng(91234)
  });
  const second = Generator.generatePuzzle({
    rows: 5,
    cols: 5,
    difficulty: 'medium',
    includeSpecial: true,
    rng: Generator.createSeededRng(91234)
  });

  assert.deepEqual(second, first);
});

test('daily boards are deterministic for each date and stage', () => {
  for (const stage of [1, 2, 3]) {
    const first = DailyChallengeManager.getDailyPuzzle('2026-08-20', stage);
    const second = DailyChallengeManager.getDailyPuzzle('2026-08-20', stage);
    assert.deepEqual(second, first, `stage ${stage} changed for the same date`);
  }

  const today = DailyChallengeManager.getDailyPuzzle('2026-08-20', 2);
  const tomorrow = DailyChallengeManager.getDailyPuzzle('2026-08-21', 2);
  assert.notEqual(boardSignature(tomorrow), boardSignature(today));
});

test('solver exposes an explicit bounded-search abort result', () => {
  const puzzle = Generator.createFallbackPuzzle(3, 3);
  const result = Solver.solve(puzzle.grid, {
    maxNodes: 0,
    deadlineMs: Infinity
  });

  assert.equal(result.isSolvable, false);
  assert.equal(result.status, 'aborted');
  assert.equal(result.aborted, true);
  assert.equal(result.abortReason, 'maxNodes');
  assert.equal(result.nodesVisited, 0);
});

test('solver distinguishes a proven deadlock from a bounded abort', () => {
  const deadlocked = [
    [
      { id: 'a', direction: 'right' },
      { id: 'b', direction: 'left' }
    ],
    [
      { id: 'c', direction: 'right' },
      { id: 'd', direction: 'left' }
    ]
  ];
  const result = Solver.solve(deadlocked);

  assert.equal(result.isSolvable, false);
  assert.equal(result.status, 'unsolvable');
  assert.equal(result.aborted, false);
  assert.equal(result.abortReason, null);
});

test('all authored campaign levels remain solvable within the default bounds', () => {
  for (const level of CAMPAIGN_LEVELS) {
    const result = Solver.solve(level.grid);
    assert.equal(result.aborted, false, `level ${level.id} exhausted ${result.abortReason}`);
    assert.equal(result.isSolvable, true, `level ${level.id} is not solvable`);
    assert.equal(
      result.solution.length,
      Solver.countRemainingArrows(level.grid),
      `level ${level.id} returned an incomplete solution`
    );
  }

  // Preserve callers that still pass maxDepth as the second positional value.
  assert.equal(Solver.solve(CAMPAIGN_LEVELS[0].grid, 200).isSolvable, true);
});

test('campaign introduces authored ice and rotator mechanics', () => {
  const frozenLevels = CAMPAIGN_LEVELS.filter((level) =>
    level.grid.flat().some((cell) => cell?.isFrozen)
  );
  const rotatorLevels = CAMPAIGN_LEVELS.filter((level) =>
    level.grid.flat().some((cell) => cell?.isRotator)
  );

  assert.ok(frozenLevels.length >= 4, 'campaign needs a meaningful ice sequence');
  assert.ok(rotatorLevels.length >= 3, 'campaign needs a meaningful rotator sequence');
  assert.ok(frozenLevels.some((level) => level.isBoss), 'ice mechanic should appear in a boss');
});

test('5x5 and 6x6 special puzzles generate and solve without pathological stalls', () => {
  const startedAt = performance.now();
  let frozenCount = 0;
  let rotatorCount = 0;

  for (const size of [5, 6]) {
    const difficulty = size === 5 ? 'medium' : 'hard';
    for (let seed = 0; seed < 12; seed++) {
      const puzzle = Generator.generatePuzzle({
        rows: size,
        cols: size,
        difficulty,
        includeSpecial: true,
        seed: `${size}:${seed}`
      });
      const result = Solver.solve(puzzle.grid, {
        maxNodes: 10000,
        deadlineMs: 500
      });

      assert.equal(puzzle.difficulty, difficulty, `${size}x${size} seed ${seed} fell back`);
      assert.equal(result.aborted, false, `${size}x${size} seed ${seed} exhausted ${result.abortReason}`);
      assert.equal(result.isSolvable, true, `${size}x${size} seed ${seed} is not solvable`);

      for (const cell of puzzle.grid.flat()) {
        if (cell?.isFrozen) frozenCount++;
        if (cell?.isRotator) rotatorCount++;
      }
    }
  }

  assert.ok(frozenCount > 0, 'stress sample did not generate frozen tiles');
  assert.ok(rotatorCount > 0, 'stress sample did not generate rotator tiles');
  assert.ok(performance.now() - startedAt < 5000, 'procedural stress sample exceeded 5 seconds');
});
