/**
 * GameState.js
 * Persistent state manager for player progress, currency, cosmetics, stats, and gardens.
 */

const STORAGE_KEY = 'ARROW_PUZZLE_SAVE_DATA_V1';
const MAX_CAMPAIGN_LEVEL = 100;
const PUZZLE_SESSION_VERSION = 1;
const MAX_SESSION_GRID_SIZE = 7;
const MAX_SESSION_HISTORY = 60;
const RESUMABLE_MODES = new Set(['campaign', 'daily', 'zen', 'custom']);
const VALID_DIRECTIONS = new Set(['up', 'right', 'down', 'left']);

function cloneGrid(grid) {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function normalizeGrid(grid, rows, cols) {
  if (!Array.isArray(grid) || grid.length !== rows) return null;

  const normalized = [];
  for (let r = 0; r < rows; r++) {
    if (!Array.isArray(grid[r]) || grid[r].length !== cols) return null;

    const row = [];
    for (let c = 0; c < cols; c++) {
      const cell = grid[r][c];
      if (cell === null) {
        row.push(null);
        continue;
      }
      if (!cell || typeof cell !== 'object') return null;

      if (cell.type === 'obstacle') {
        row.push({
          id: typeof cell.id === 'string' ? cell.id : `session_${r}_${c}`,
          type: 'obstacle',
          direction: null
        });
        continue;
      }

      if (!VALID_DIRECTIONS.has(cell.direction)) return null;
      row.push({
        id: typeof cell.id === 'string' ? cell.id : `session_${r}_${c}`,
        type: 'arrow',
        direction: cell.direction,
        isFrozen: Boolean(cell.isFrozen),
        isRotator: Boolean(cell.isRotator)
      });
    }
    normalized.push(row);
  }
  return normalized;
}

function normalizePuzzleSession(rawSession) {
  if (!rawSession || typeof rawSession !== 'object' || !RESUMABLE_MODES.has(rawSession.mode)) {
    return null;
  }

  const rawLevel = rawSession.levelData;
  const rows = Number(rawLevel?.rows);
  const cols = Number(rawLevel?.cols);
  if (
    !Number.isInteger(rows) ||
    !Number.isInteger(cols) ||
    rows < 1 ||
    cols < 1 ||
    rows > MAX_SESSION_GRID_SIZE ||
    cols > MAX_SESSION_GRID_SIZE
  ) {
    return null;
  }

  const levelGrid = normalizeGrid(rawLevel.grid, rows, cols);
  const grid = normalizeGrid(rawSession.grid, rows, cols);
  const initialGrid = normalizeGrid(rawSession.initialGrid, rows, cols);
  if (!levelGrid || !grid || !initialGrid) return null;

  const historyStack = Array.isArray(rawSession.historyStack)
    ? rawSession.historyStack
      .slice(-MAX_SESSION_HISTORY)
      .map((entry) => {
        const snapshot = normalizeGrid(entry?.gridSnapshot, rows, cols);
        if (!snapshot) return null;
        return {
          gridSnapshot: snapshot,
          r: Number.isInteger(entry.r) ? entry.r : null,
          c: Number.isInteger(entry.c) ? entry.c : null
        };
      })
      .filter(Boolean)
    : [];

  const dailyStage = Number(rawLevel.dailyStage);
  return {
    version: PUZZLE_SESSION_VERSION,
    mode: rawSession.mode,
    hudTitle: typeof rawSession.hudTitle === 'string' ? rawSession.hudTitle : rawLevel.title || 'Arrow Flow',
    hudSubTitle: typeof rawSession.hudSubTitle === 'string' ? rawSession.hudSubTitle : 'Puzzle in progress',
    levelData: {
      id: typeof rawLevel.id === 'string' || typeof rawLevel.id === 'number' ? rawLevel.id : 'resumed',
      title: typeof rawLevel.title === 'string' ? rawLevel.title : 'Resumed Puzzle',
      rows,
      cols,
      grid: levelGrid,
      ...(rawLevel.isBoss ? { isBoss: true } : {}),
      ...(typeof rawLevel.dailyDate === 'string' ? { dailyDate: rawLevel.dailyDate } : {}),
      ...(Number.isInteger(dailyStage) ? { dailyStage } : {})
    },
    grid,
    initialGrid,
    historyStack,
    elapsedSeconds: Math.max(0, Math.floor(Number(rawSession.elapsedSeconds) || 0)),
    mistakes: Math.max(0, Math.floor(Number(rawSession.mistakes) || 0)),
    hintsUsed: Math.max(0, Math.floor(Number(rawSession.hintsUsed) || 0)),
    moveCount: Math.max(0, Math.floor(Number(rawSession.moveCount) || 0)),
    savedAt: Number.isFinite(rawSession.savedAt) ? rawSession.savedAt : Date.now()
  };
}

function deepMerge(base, saved) {
  if (Array.isArray(base)) return Array.isArray(saved) ? saved : base;
  if (!base || typeof base !== 'object') return saved === undefined ? base : saved;

  const result = { ...base };
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return result;

  Object.keys(saved).forEach((key) => {
    const baseValue = base[key];
    const savedValue = saved[key];
    result[key] = baseValue && typeof baseValue === 'object' && !Array.isArray(baseValue)
      ? deepMerge(baseValue, savedValue)
      : savedValue;
  });
  return result;
}

export class GameStateManager {
  constructor() {
    this.data = this.getDefaultData();
    this.load();
  }

  getDefaultData() {
    return {
      saveVersion: 2,
      coins: 150,
      stars: 5,
      lifetimeStars: 5,
      gems: 20,
      brainScore: 1050,
      currentLevel: 1,
      maxUnlockedLevel: 1,
      levelStars: {}, // { levelId: 3 }
      
      hintsCount: 5,
      undoCount: 5,
      lives: 3,
      isZenMode: false,
      hasSeenTutorial: false,
      
      currentTheme: 'theme-obsidian',
      equippedSkin: 'skin_default',
      equippedTrail: 'default',
      unlockedSkins: ['skin_default', 'skin_glass'],
      unlockedTrails: ['default'],
      unlockedBadges: [],
      
      gardenProgress: { garden_village: {} },
      currentGardenId: 'garden_village',
      unlockedGardenIds: ['garden_village'],
      
      seasonPassXP: 120,
      claimedPassTiers: [0],
      
      dailyStreak: 0,
      lastPlayedDailyDate: null,
      dailyCompletedStages: {}, // { 'YYYY-MM-DD': [1, 2] }
      dailyQuestClaims: {},
      dailyQuestProgress: {},
      
      lastLuckySpinDate: null,
      activePuzzleSession: null,

      settings: {
        soundEnabled: true,
        hapticsEnabled: true
      },
      
      stats: {
        levelsCompleted: 0,
        arrowsCleared: 0,
        maxCombo: 0,
        perfectClears: 0,
        totalPlayTime: 0,
        bestTimes: {},
        bestBlitzScore: 0,
        blitzBoardsCleared: 0,
        dailyStagesCompleted: 0,
        spatialScore: 110,
        focusScore: 95,
        speedScore: 105
      }
    };
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.data = deepMerge(this.getDefaultData(), parsed);
        const earnedLevelStars = Object.values(this.data.levelStars || {})
          .reduce((total, value) => total + (Number(value) || 0), 0);
        this.data.lifetimeStars = Math.max(
          Number(this.data.lifetimeStars) || 0,
          Number(this.data.stars) || 0,
          5 + earnedLevelStars
        );
        this.data.currentLevel = Math.min(
          MAX_CAMPAIGN_LEVEL,
          Math.max(1, Number(this.data.currentLevel) || 1)
        );
        this.data.maxUnlockedLevel = Math.min(
          MAX_CAMPAIGN_LEVEL,
          Math.max(1, Number(this.data.maxUnlockedLevel) || 1)
        );
        this.data.activePuzzleSession = normalizePuzzleSession(this.data.activePuzzleSession);
      }
    } catch (e) {
      console.warn('Could not load game save:', e);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Could not save game data:', e);
    }
  }

  // --- Resumable Puzzle Session ---

  getActivePuzzleSession() {
    const session = normalizePuzzleSession(this.data.activePuzzleSession);
    return session
      ? {
        ...session,
        levelData: { ...session.levelData, grid: cloneGrid(session.levelData.grid) },
        grid: cloneGrid(session.grid),
        initialGrid: cloneGrid(session.initialGrid),
        historyStack: session.historyStack.map((entry) => ({
          ...entry,
          gridSnapshot: cloneGrid(entry.gridSnapshot)
        }))
      }
      : null;
  }

  saveActivePuzzleSession(session) {
    const normalized = normalizePuzzleSession(session);
    if (!normalized) return false;
    this.data.activePuzzleSession = normalized;
    this.save();
    return true;
  }

  clearActivePuzzleSession() {
    if (!this.data.activePuzzleSession) return;
    this.data.activePuzzleSession = null;
    this.save();
  }

  // --- Currencies & Rewards ---

  addCoins(amount) {
    this.data.coins += amount;
    this.save();
  }

  spendCoins(amount) {
    if (this.data.coins >= amount) {
      this.data.coins -= amount;
      this.save();
      return true;
    }
    return false;
  }

  addStars(amount) {
    this.data.stars += amount;
    this.data.lifetimeStars += Math.max(0, amount);
    this.save();
  }

  spendStars(amount) {
    if (this.data.stars >= amount) {
      this.data.stars -= amount;
      this.save();
      return true;
    }
    return false;
  }

  addGems(amount) {
    this.data.gems += amount;
    this.save();
  }

  addPassXP(amount) {
    this.data.seasonPassXP += amount;
    this.save();
  }

  // --- Level Progression & Brain IQ ---

  recordLevelComplete(levelId, stars = 3, arrowCount = 10, timeSeconds = 20, mistakes = 0, combo = 1) {
    const currentStars = this.data.levelStars[levelId] || 0;
    const isFirstClear = currentStars === 0;
    const starDiff = Math.max(0, stars - currentStars);

    if (isFirstClear) {
      this.data.stats.levelsCompleted++;
      this.data.stats.arrowsCleared += arrowCount;
      if (mistakes === 0) this.data.stats.perfectClears++;
    }

    if (starDiff > 0) {
      this.data.stars += starDiff;
      this.data.lifetimeStars += starDiff;
      this.data.levelStars[levelId] = Math.max(stars, currentStars);
    }

    const previousBest = this.data.stats.bestTimes[levelId];
    if (!previousBest || timeSeconds < previousBest) this.data.stats.bestTimes[levelId] = timeSeconds;

    this.recordDailyQuestActivity({
      arrows: arrowCount,
      combo,
      campaignLevelId: typeof levelId === 'number' ? levelId : null
    });

    // Unlock next level
    if (typeof levelId === 'number') {
      if (levelId >= this.data.maxUnlockedLevel) {
        this.data.maxUnlockedLevel = Math.min(MAX_CAMPAIGN_LEVEL, levelId + 1);
      }
      this.data.currentLevel = Math.min(
        MAX_CAMPAIGN_LEVEL,
        Math.max(this.data.currentLevel, levelId + 1)
      );
    }

    // Calculate IQ Performance Gain
    const fullIqGain = Math.max(5, Math.floor(25 - (timeSeconds * 0.3) - (mistakes * 5)));
    const iqGain = isFirstClear ? fullIqGain : starDiff > 0 ? Math.max(2, starDiff * 2) : 0;
    this.data.brainScore += iqGain;
    if (iqGain > 0) {
      this.data.stats.spatialScore = Math.min(180, this.data.stats.spatialScore + Math.floor(iqGain * 0.4));
      this.data.stats.focusScore = Math.min(180, this.data.stats.focusScore + (mistakes === 0 ? 3 : 1));
      this.data.stats.speedScore = Math.min(180, this.data.stats.speedScore + (timeSeconds < 25 ? 4 : 1));
    }

    // First clears earn the full reward; mastery improvements earn a small bonus.
    const coinsWon = isFirstClear ? 20 + stars * 10 : starDiff * 10;
    const passXPWon = isFirstClear ? 35 : starDiff * 10;
    this.data.coins += coinsWon;
    this.data.seasonPassXP += passXPWon;

    this.save();

    return {
      iqGain,
      coinsWon,
      starsWon: starDiff,
      passXPWon,
      isFirstClear,
      newBrainScore: this.data.brainScore
    };
  }

  recordDailyStageComplete(dateKey, stage, winData = {}) {
    const completed = this.data.dailyCompletedStages[dateKey] || [];
    if (completed.includes(stage)) {
      return { coinsWon: 0, starsWon: 0, passXPWon: 0, alreadyCompleted: true };
    }

    if (stage > 1 && !completed.includes(stage - 1)) {
      return { coinsWon: 0, starsWon: 0, passXPWon: 0, locked: true };
    }

    const rewardsByStage = {
      1: { coinsWon: 50, starsWon: 0, passXPWon: 35 },
      2: { coinsWon: 100, starsWon: 3, passXPWon: 60 },
      3: { coinsWon: 150, starsWon: 5, passXPWon: 100 }
    };
    const rewards = rewardsByStage[stage] || rewardsByStage[1];

    const wasPlayedToday = this.data.lastPlayedDailyDate === dateKey;
    if (!wasPlayedToday) {
      const current = new Date(`${dateKey}T12:00:00`);
      const previous = this.data.lastPlayedDailyDate
        ? new Date(`${this.data.lastPlayedDailyDate}T12:00:00`)
        : null;
      const dayDiff = previous ? Math.round((current - previous) / 86400000) : null;
      this.data.dailyStreak = dayDiff === 1 ? (this.data.dailyStreak || 0) + 1 : 1;
      this.data.lastPlayedDailyDate = dateKey;
    }

    this.data.dailyCompletedStages[dateKey] = [...completed, stage].sort((a, b) => a - b);
    this.data.coins += rewards.coinsWon;
    this.data.stars += rewards.starsWon;
    this.data.lifetimeStars += rewards.starsWon;
    this.data.seasonPassXP += rewards.passXPWon;
    this.data.stats.dailyStagesCompleted++;
    this.data.stats.arrowsCleared += winData.arrowCount || 0;
    this.recordDailyQuestActivity({
      arrows: winData.arrowCount || 0,
      combo: winData.combo || 1
    }, dateKey);
    this.save();

    return {
      ...rewards,
      streak: this.data.dailyStreak,
      allStagesComplete: this.data.dailyCompletedStages[dateKey].length >= 3,
      alreadyCompleted: false
    };
  }

  recordBlitzComplete(finalScore, boardsCleared) {
    const previousBest = this.data.stats.bestBlitzScore || 0;
    const isNewBest = finalScore > previousBest;
    this.data.stats.bestBlitzScore = Math.max(previousBest, finalScore);
    this.data.stats.blitzBoardsCleared = Math.max(
      this.data.stats.blitzBoardsCleared || 0,
      boardsCleared
    );
    const coinsWon = Math.min(90, boardsCleared * 8 + (boardsCleared > 0 ? 10 : 0));
    this.data.coins += coinsWon;
    this.save();
    return { isNewBest, bestScore: this.data.stats.bestBlitzScore, coinsWon };
  }

  canUseDailySpin(dateKey) {
    return this.data.lastLuckySpinDate !== dateKey;
  }

  markDailySpinUsed(dateKey) {
    if (!this.canUseDailySpin(dateKey)) return false;
    this.data.lastLuckySpinDate = dateKey;
    this.save();
    return true;
  }

  isDailyQuestClaimed(dateKey, questId) {
    return (this.data.dailyQuestClaims[dateKey] || []).includes(questId);
  }

  claimDailyQuest(dateKey, questId, rewardXP) {
    if (this.isDailyQuestClaimed(dateKey, questId)) return false;
    const progress = this.getDailyQuestProgress(dateKey);
    const eligibility = {
      quest_1: (progress.arrows || 0) >= 30,
      quest_2: (progress.maxCombo || 0) >= 4,
      quest_3: (progress.campaignLevelIds?.length || 0) >= 2,
      quest_4: (progress.gardenUpgrades || 0) >= 1
    };
    if (!eligibility[questId]) return false;
    const claims = this.data.dailyQuestClaims[dateKey] || [];
    this.data.dailyQuestClaims[dateKey] = [...claims, questId];
    this.data.seasonPassXP += rewardXP;
    this.save();
    return true;
  }

  getLocalDateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  getDailyQuestProgress(dateKey = this.getLocalDateKey()) {
    if (!this.data.dailyQuestProgress[dateKey]) {
      this.data.dailyQuestProgress[dateKey] = {
        arrows: 0,
        maxCombo: 0,
        campaignLevelIds: [],
        gardenUpgrades: 0
      };
    }
    return this.data.dailyQuestProgress[dateKey];
  }

  recordDailyQuestActivity(activity = {}, dateKey = this.getLocalDateKey()) {
    const progress = this.getDailyQuestProgress(dateKey);
    progress.arrows += Math.max(0, Number(activity.arrows) || 0);
    progress.maxCombo = Math.max(progress.maxCombo, Number(activity.combo) || 0);
    progress.gardenUpgrades += Math.max(0, Number(activity.gardenUpgrades) || 0);
    if (
      activity.campaignLevelId !== null &&
      activity.campaignLevelId !== undefined &&
      !progress.campaignLevelIds.includes(activity.campaignLevelId)
    ) {
      progress.campaignLevelIds.push(activity.campaignLevelId);
    }
    return progress;
  }

  // --- Customization ---

  setTheme(themeClass) {
    this.data.currentTheme = themeClass;
    document.body.className = themeClass;
    this.save();
  }

  equipSkin(skinId) {
    this.data.equippedSkin = skinId;
    this.save();
  }

  equipTrail(trailId) {
    this.data.equippedTrail = trailId;
    this.save();
  }

  unlockSkin(skinId, cost = 100) {
    if (this.data.unlockedSkins.includes(skinId)) {
      this.data.equippedSkin = skinId;
      this.save();
      return true;
    }
    if (this.data.coins < cost) return false;
    this.data.coins -= cost;
    this.data.unlockedSkins.push(skinId);
    this.data.equippedSkin = skinId;
    this.save();
    return true;
  }

  unlockTrail(trailId, cost = 100) {
    if (this.data.unlockedTrails.includes(trailId)) {
      this.data.equippedTrail = trailId;
      this.save();
      return true;
    }
    if (this.data.coins < cost) return false;
    this.data.coins -= cost;
    this.data.unlockedTrails.push(trailId);
    this.data.equippedTrail = trailId;
    this.save();
    return true;
  }

  // --- Garden Metagame ---

  upgradeGardenDecor(gardenId, decorId, costStars = 3) {
    if (this.spendStars(costStars)) {
      if (!this.data.gardenProgress[gardenId]) {
        this.data.gardenProgress[gardenId] = {};
      }
      const current = this.data.gardenProgress[gardenId][decorId] || 0;
      this.data.gardenProgress[gardenId][decorId] = current + 1;
      this.recordDailyQuestActivity({ gardenUpgrades: 1 });
      this.addPassXP(50);
      this.save();
      return true;
    }
    return false;
  }

  getGardenLevel(gardenId) {
    const garden = this.data.gardenProgress[gardenId] || {};
    let total = 0;
    for (const key in garden) {
      total += garden[key] || 0;
    }
    return total;
  }
}

export const gameState = new GameStateManager();
