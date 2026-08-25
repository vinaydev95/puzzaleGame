import test from 'node:test';
import assert from 'node:assert/strict';

const memory = new Map();
globalThis.localStorage = {
  getItem(key) {
    return memory.has(key) ? memory.get(key) : null;
  },
  setItem(key, value) {
    memory.set(key, String(value));
  },
  removeItem(key) {
    memory.delete(key);
  },
  clear() {
    memory.clear();
  }
};

const { GameStateManager } = await import('../src/engine/GameState.js');

function freshState() {
  memory.clear();
  return new GameStateManager();
}

test('campaign rewards are paid once and mastery only pays the improvement', () => {
  const state = freshState();
  const first = state.recordLevelComplete(1, 1, 5, 18, 0);
  const afterFirst = {
    coins: state.data.coins,
    stars: state.data.stars,
    xp: state.data.seasonPassXP,
    rating: state.data.brainScore
  };

  assert.equal(first.isFirstClear, true);
  assert.equal(first.starsWon, 1);

  const replay = state.recordLevelComplete(1, 1, 5, 15, 0);
  assert.equal(replay.coinsWon, 0);
  assert.equal(replay.starsWon, 0);
  assert.equal(replay.iqGain, 0);
  assert.equal(state.data.coins, afterFirst.coins);
  assert.equal(state.data.stars, afterFirst.stars);
  assert.equal(state.data.seasonPassXP, afterFirst.xp);
  assert.equal(state.data.brainScore, afterFirst.rating);

  const mastery = state.recordLevelComplete(1, 3, 5, 12, 0);
  assert.equal(mastery.isFirstClear, false);
  assert.equal(mastery.starsWon, 2);
  assert.equal(mastery.coinsWon, 20);
  assert.equal(state.data.levelStars[1], 3);
});

test('campaign frontier is monotonic and capped at level 100', () => {
  const state = freshState();
  state.data.currentLevel = 50;
  state.data.maxUnlockedLevel = 50;
  state.recordLevelComplete(2, 3, 4, 10, 0);
  assert.equal(state.data.currentLevel, 50);
  assert.equal(state.data.maxUnlockedLevel, 50);

  state.recordLevelComplete(100, 3, 20, 60, 0);
  assert.equal(state.data.currentLevel, 100);
  assert.equal(state.data.maxUnlockedLevel, 100);
});

test('daily stages enforce sequence and cannot be rewarded twice', () => {
  const state = freshState();
  const date = '2026-08-20';

  assert.equal(state.recordDailyStageComplete(date, 2).locked, true);
  const first = state.recordDailyStageComplete(date, 1, { arrowCount: 8 });
  assert.equal(first.coinsWon, 50);
  assert.deepEqual(state.data.dailyCompletedStages[date], [1]);

  const duplicate = state.recordDailyStageComplete(date, 1, { arrowCount: 8 });
  assert.equal(duplicate.alreadyCompleted, true);
  assert.equal(duplicate.coinsWon, 0);

  const second = state.recordDailyStageComplete(date, 2);
  assert.equal(second.starsWon, 3);
  assert.deepEqual(state.data.dailyCompletedStages[date], [1, 2]);
});

test('daily spin and quest claims are atomic per date', () => {
  const state = freshState();
  const date = '2026-08-20';

  assert.equal(state.markDailySpinUsed(date), true);
  assert.equal(state.markDailySpinUsed(date), false);
  assert.equal(state.canUseDailySpin(date), false);

  assert.equal(state.claimDailyQuest(date, 'quest_1', 60), false);
  state.recordDailyQuestActivity({ arrows: 30 }, date);
  assert.equal(state.claimDailyQuest(date, 'quest_1', 60), true);
  assert.equal(state.claimDailyQuest(date, 'quest_1', 60), false);
  assert.equal(state.data.seasonPassXP, 180);
});

test('older shallow saves migrate with complete nested defaults', () => {
  memory.clear();
  memory.set('ARROW_PUZZLE_SAVE_DATA_V1', JSON.stringify({
    coins: 20,
    stats: { levelsCompleted: 4 },
    settings: { soundEnabled: false }
  }));
  const state = new GameStateManager();

  assert.equal(state.data.coins, 20);
  assert.equal(state.data.stats.levelsCompleted, 4);
  assert.equal(state.data.stats.focusScore, 95);
  assert.equal(state.data.settings.soundEnabled, false);
  assert.equal(state.data.settings.hapticsEnabled, true);
});

test('unfinished puzzles can be restored safely without sharing mutable board data', () => {
  const state = freshState();
  const board = [
    [{ id: 'resume_arrow', type: 'arrow', direction: 'left' }, null],
    [null, { id: 'resume_wall', type: 'obstacle', direction: null }]
  ];
  const session = {
    mode: 'campaign',
    hudTitle: 'Level Seven',
    hudSubTitle: 'Level 7',
    levelData: {
      id: 7,
      title: 'Level Seven',
      rows: 2,
      cols: 2,
      grid: board
    },
    grid: board,
    initialGrid: board,
    historyStack: [],
    elapsedSeconds: 42,
    mistakes: 1,
    hintsUsed: 0,
    moveCount: 3
  };

  assert.equal(state.saveActivePuzzleSession(session), true);
  const restored = state.getActivePuzzleSession();
  assert.equal(restored.elapsedSeconds, 42);
  assert.equal(restored.grid[0][0].direction, 'left');

  restored.grid[0][0].direction = 'right';
  assert.equal(state.getActivePuzzleSession().grid[0][0].direction, 'left');
  assert.equal(new GameStateManager().getActivePuzzleSession().moveCount, 3);

  assert.equal(state.saveActivePuzzleSession({ mode: 'blitz' }), false);
  state.clearActivePuzzleSession();
  assert.equal(state.getActivePuzzleSession(), null);
});
